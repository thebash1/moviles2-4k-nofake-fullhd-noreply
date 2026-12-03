package com.rlsistemas.gestion;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rlsistemas.gestion.dto.AuthDtos.LoginRequest;
import com.rlsistemas.gestion.dto.AuthDtos.UpdateProfileRequest;
import com.rlsistemas.gestion.dto.CategoryDtos.CategoryRequest;
import com.rlsistemas.gestion.dto.CompanyDtos.CompanySettingsRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteLaborItemRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteProductItemRequest;
import com.rlsistemas.gestion.dto.QuoteDtos.QuoteRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.data.mongodb.uri=mongodb://127.0.0.1:27017/sistema_gestion_octa_test",
        "app.uploads.dir=target/test-uploads"
})
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class BackendApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String jwtToken;

    @BeforeEach
    void authenticate() throws Exception {
        LoginRequest loginReq = new LoginRequest("admin@sistema.com", "admin123");
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("admin@sistema.com"))
                .andReturn();

        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString(StandardCharsets.UTF_8));
        this.jwtToken = json.get("token").asText();
    }

    @Test
    @Order(1)
    void healthAndAuthFlowWorks() throws Exception {
        mockMvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("admin@sistema.com"))
                .andExpect(jsonPath("$.role").value("admin"));
    }

    @Test
    @Order(2)
    void categoryAndProductCrudWorks() throws Exception {
        // Crear categoría
        String catName = "Control de Acceso Test " + System.currentTimeMillis();
        MvcResult catRes = mockMvc.perform(post("/api/products/categories")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CategoryRequest(catName))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value(catName))
                .andReturn();

        long catId = objectMapper.readTree(catRes.getResponse().getContentAsString(StandardCharsets.UTF_8)).get("id").asLong();

        // Crear producto con imagen multipart
        MockMultipartFile imageFile = new MockMultipartFile(
                "image", "camara.jpg", "image/jpeg", "fake-image-bytes".getBytes(StandardCharsets.UTF_8)
        );

        MvcResult prodRes = mockMvc.perform(multipart("/api/products")
                        .file(imageFile)
                        .param("name", "Cámara IP Test 4MP")
                        .param("description", "Cámara PoE exterior")
                        .param("price", "185000")
                        .param("stock", "10")
                        .param("min_stock", "3")
                        .param("category_id", String.valueOf(catId))
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Cámara IP Test 4MP"))
                .andExpect(jsonPath("$.stock").value(10))
                .andExpect(jsonPath("$.category_name").value(catName))
                .andExpect(jsonPath("$.image_url").isNotEmpty())
                .andReturn();

        long prodId = objectMapper.readTree(prodRes.getResponse().getContentAsString(StandardCharsets.UTF_8)).get("id").asLong();

        // Renombrar categoría actualiza producto desnormalizado
        String updatedCatName = catName + " Editado";
        mockMvc.perform(put("/api/products/categories/" + catId)
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CategoryRequest(updatedCatName))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value(updatedCatName));

        mockMvc.perform(get("/api/products/" + prodId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.category_name").value(updatedCatName));

        // Soft delete producto
        mockMvc.perform(delete("/api/products/" + prodId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/products/" + prodId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isNotFound());
    }

    @Test
    @Order(3)
    void quoteDemoAndRealStockTransactionWorks() throws Exception {
        // Obtener primer producto activo
        MvcResult listRes = mockMvc.perform(get("/api/products")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode products = objectMapper.readTree(listRes.getResponse().getContentAsString(StandardCharsets.UTF_8));
        assertThat(products.size()).isGreaterThan(0);

        long prodId = products.get(0).get("id").asLong();
        int initialStock = products.get(0).get("stock").asInt();
        BigDecimal unitPrice = new BigDecimal(products.get(0).get("price").asText());

        // 1. Crear cotización DEMO (NO descuenta stock)
        QuoteProductItemRequest pItem = new QuoteProductItemRequest();
        pItem.setProductId(prodId);
        pItem.setQuantity(2);
        pItem.setUnitPrice(unitPrice);

        QuoteLaborItemRequest lItem = new QuoteLaborItemRequest();
        lItem.setDescription("Instalación punto de red");
        lItem.setQuantity(1);
        lItem.setUnitPrice(new BigDecimal("50000"));

        QuoteRequest demoReq = new QuoteRequest();
        demoReq.setMode("DEMO");
        demoReq.setClientName("Cliente Demo Test");
        demoReq.setClientInfo("123456789");
        demoReq.setClientPhone("3001234567");
        demoReq.setItems(List.of(pItem));
        demoReq.setLaborItems(List.of(lItem));

        MvcResult demoQuoteRes = mockMvc.perform(post("/api/quotes")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(demoReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.mode").value("DEMO"))
                .andReturn();

        long quoteId = objectMapper.readTree(demoQuoteRes.getResponse().getContentAsString(StandardCharsets.UTF_8)).get("id").asLong();

        // Verificar que el stock NO cambió en modo DEMO
        mockMvc.perform(get("/api/products/" + prodId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(initialStock));

        // 2. Actualizar la cotización a modo REAL (debe descontar 2 unidades del stock)
        demoReq.setMode("REAL");
        mockMvc.perform(put("/api/quotes/" + quoteId)
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(demoReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("REAL"));

        mockMvc.perform(get("/api/products/" + prodId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(initialStock - 2));

        // 3. Actualizar cantidad en modo REAL de 2 a 3 unidades (debe restituir 2 y descontar 3 => initialStock - 3)
        pItem.setQuantity(3);
        mockMvc.perform(put("/api/quotes/" + quoteId)
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(demoReq)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/products/" + prodId)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(initialStock - 3));
    }

    @Test
    @Order(4)
    void dashboardStatsWorks() throws Exception {
        mockMvc.perform(get("/api/dashboard/stats")
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").isNumber())
                .andExpect(jsonPath("$.totalQuotes").isNumber())
                .andExpect(jsonPath("$.totalSales").isNumber())
                .andExpect(jsonPath("$.lowStockProducts").isArray())
                .andExpect(jsonPath("$.recentSales").isArray());
    }

    @Test
    @Order(5)
    void profileAndCompanySettingsCrudWorks() throws Exception {
        // GET /api/company es público
        mockMvc.perform(get("/api/company"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.businessName").isNotEmpty())
                .andExpect(jsonPath("$.ownerName").isNotEmpty());

        // PUT /api/company requiere autenticación
        CompanySettingsRequest companyReq = new CompanySettingsRequest();
        companyReq.setBusinessName("Seguridad Integral Octa");
        companyReq.setOwnerName("Rafael Jácome");
        companyReq.setTagline("Videovigilancia y Domótica");
        companyReq.setNit("900123456-7");
        companyReq.setAddress("Carrera 10 # 5-20");
        companyReq.setCity("Aguachica · Cesar");
        companyReq.setPhones("318 815 6992");
        companyReq.setQuoteValidityDays(5);
        companyReq.setQuoteNotes("Garantía de 1 año en equipos.");

        mockMvc.perform(put("/api/company")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(companyReq)))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(put("/api/company")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(companyReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.businessName").value("Seguridad Integral Octa"))
                .andExpect(jsonPath("$.nit").value("900123456-7"))
                .andExpect(jsonPath("$.quoteValidityDays").value(5));

        // Subir logo de empresa
        MockMultipartFile logoFile = new MockMultipartFile(
                "logo", "logo.png", "image/png", "fake-logo-bytes".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/company/logo")
                        .file(logoFile)
                        .header("Authorization", "Bearer " + jwtToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.logoUrl").isNotEmpty());

        // Actualizar perfil de usuario y luego restaurar correo/nombre originales
        UpdateProfileRequest profileReq = new UpdateProfileRequest();
        profileReq.setName("Administrador Octa");
        profileReq.setEmail("admin@sistema.com");
        profileReq.setPhone("318 815 6992");

        mockMvc.perform(put("/api/auth/profile")
                        .header("Authorization", "Bearer " + jwtToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profileReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.name").value("Administrador Octa"))
                .andExpect(jsonPath("$.user.phone").value("318 815 6992"));
    }
}
