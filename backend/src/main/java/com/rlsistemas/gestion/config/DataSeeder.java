package com.rlsistemas.gestion.config;

import com.rlsistemas.gestion.model.CategoryDocument;
import com.rlsistemas.gestion.model.CompanySettingsDocument;
import com.rlsistemas.gestion.model.ProductDocument;
import com.rlsistemas.gestion.model.QuoteDocument;
import com.rlsistemas.gestion.model.QuoteItemEmbedded;
import com.rlsistemas.gestion.model.UserDocument;
import com.rlsistemas.gestion.repository.CategoryRepository;
import com.rlsistemas.gestion.repository.CompanySettingsRepository;
import com.rlsistemas.gestion.repository.ProductRepository;
import com.rlsistemas.gestion.repository.QuoteRepository;
import com.rlsistemas.gestion.repository.UserRepository;
import com.rlsistemas.gestion.service.SequenceGeneratorService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final QuoteRepository quoteRepository;
    private final CompanySettingsRepository companySettingsRepository;
    private final SequenceGeneratorService sequenceGenerator;
    private final PasswordEncoder passwordEncoder;

    private final boolean seedEnabled;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminName;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            QuoteRepository quoteRepository,
            CompanySettingsRepository companySettingsRepository,
            SequenceGeneratorService sequenceGenerator,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.enabled:true}") boolean seedEnabled,
            @Value("${app.seed.admin-email:admin@sistema.com}") String adminEmail,
            @Value("${app.seed.admin-password:admin123}") String adminPassword,
            @Value("${app.seed.admin-name:Administrador}") String adminName) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.quoteRepository = quoteRepository;
        this.companySettingsRepository = companySettingsRepository;
        this.sequenceGenerator = sequenceGenerator;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        // 0. Sembrar configuración de empresa si no existe
        if (!companySettingsRepository.existsById(CompanySettingsDocument.SINGLETON_ID)) {
            companySettingsRepository.save(CompanySettingsDocument.defaults());
            log.info("✅ Configuración inicial de empresa creada en MongoDB");
        }

        // 1. Sembrar usuario administrador si no existe
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            UserDocument admin = new UserDocument(
                    sequenceGenerator.generateSequence(UserDocument.SEQUENCE_NAME),
                    adminEmail,
                    passwordEncoder.encode(adminPassword),
                    adminName,
                    "admin"
            );
            userRepository.save(admin);
            log.info("✅ Usuario administrador inicial creado: {}", adminEmail);
        }

        // 2. Sembrar categorías si la colección está vacía
        if (categoryRepository.count() == 0) {
            List<String> catNames = List.of(
                    "Cámaras de Seguridad",
                    "DVR y Grabadores",
                    "Accesorios y Cableado",
                    "Electrónica",
                    "Herramientas"
            );
            for (String name : catNames) {
                CategoryDocument cat = new CategoryDocument(
                        sequenceGenerator.generateSequence(CategoryDocument.SEQUENCE_NAME),
                        name
                );
                categoryRepository.save(cat);
            }
            log.info("✅ {} categorías iniciales creadas en MongoDB", catNames.size());
        }

        // 3. Sembrar productos si la colección está vacía
        if (productRepository.count() == 0) {
            CategoryDocument catCamaras = categoryRepository.findByNameIgnoreCase("Cámaras de Seguridad").orElse(null);
            CategoryDocument catDvr = categoryRepository.findByNameIgnoreCase("DVR y Grabadores").orElse(null);
            CategoryDocument catAcc = categoryRepository.findByNameIgnoreCase("Accesorios y Cableado").orElse(null);
            CategoryDocument catElec = categoryRepository.findByNameIgnoreCase("Electrónica").orElse(null);
            CategoryDocument catHerr = categoryRepository.findByNameIgnoreCase("Herramientas").orElse(null);

            seedProduct("Cámara Domo Full Color 3K Hikvision", "Cámara domo 3K ColorVu audio integrado lente 2.8mm exterior IP67", new BigDecimal("145000"), 18, 5, "/uploads/product_1784811525704.jpeg", catCamaras);
            seedProduct("Cámara Bala Exterior 2MP Hilook IR 20m", "Cámara tipo bala 1080p visión nocturna inteligente Smart IR", new BigDecimal("95000"), 24, 6, "/uploads/product_1784812425574.jpeg", catCamaras);
            seedProduct("Cámara WiFi Robótica PTZ 360° Ezviz", "Seguimiento inteligente, audio bidireccional y visión nocturna a color", new BigDecimal("210000"), 3, 5, "/uploads/product_1784812480165.jpeg", catCamaras);
            seedProduct("DVR 8 Canales AcuSense 5MP Lite", "Grabador digital pentahíbrido H.265+ con detección de movimiento 2.0", new BigDecimal("380000"), 8, 3, "/uploads/product_1784812595961.jpeg", catDvr);
            seedProduct("Disco Duro 1TB Especial Videovigilancia", "Disco duro Purple 1TB diseñado para operación continua 24/7", new BigDecimal("245000"), 10, 4, "/uploads/product_1784812637001.jpeg", catDvr);
            seedProduct("Fuente de Poder 12V 2A Certificada", "Adaptador regulado 12V 2Amperios para cámaras de seguridad", new BigDecimal("18000"), 40, 10, "/uploads/product_1784812679462.jpeg", catAcc);
            seedProduct("Par de Video Balun HD Pasivo", "Transceptor de video por cable UTP hasta 300m compatible HD-TVI/CVI/AHD", new BigDecimal("12000"), 50, 15, "/uploads/product_1784812722124.jpeg", catAcc);
            seedProduct("Rollo Cable UTP Cat 5e Exterior (Metro)", "Cable UTP encauchetado doble chaqueta para intemperie", new BigDecimal("2500"), 250, 50, "/uploads/product_1784812762288.jpeg", catAcc);
            seedProduct("Monitor 27\" 4K", "Panel IPS, 144Hz, HDR400 ideal para centro de monitoreo CCTV", new BigDecimal("890000"), 7, 3, "/uploads/product_1784812846175.jpeg", catElec);
            seedProduct("Teclado Mecánico", "Switches blue, retroiluminado RGB", new BigDecimal("165000"), 4, 5, "/uploads/product_1784812889695.jpeg", catElec);
            seedProduct("Taladro Percutor", "850W, velocidad variable, maletín incluido para instalación", new BigDecimal("280000"), 2, 5, "/uploads/product_1784812975051.jpeg", catHerr);
            seedProduct("Destornillador Set", "Set 32 piezas de precisión, magnético", new BigDecimal("65000"), 30, 8, "/uploads/product_1784813156801.jpeg", catHerr);

            log.info("✅ 12 productos iniciales sembrados en MongoDB");
        }

        // 4. Sembrar cotizaciones iniciales de demostración y venta real si no existen
        if (quoteRepository.count() == 0) {
            List<ProductDocument> prods = productRepository.findAll();
            if (prods.size() >= 3) {
                ProductDocument p1 = prods.get(0);
                ProductDocument p2 = prods.get(3);

                QuoteDocument qReal = new QuoteDocument();
                qReal.setId(sequenceGenerator.generateSequence(QuoteDocument.SEQUENCE_NAME));
                qReal.setMode("REAL");
                qReal.setStatus("COMPLETED");
                qReal.setClientName("Ferretería Central Aguachica");
                qReal.setClientInfo("900.412.889-1");
                qReal.setClientPhone("315 442 9981");
                qReal.setUserId(1L);
                qReal.setCreatedByName(adminName);

                QuoteItemEmbedded item1 = new QuoteItemEmbedded();
                item1.setId(1L);
                item1.setItemType("product");
                item1.setProductId(p1.getId());
                item1.setProductName(p1.getName());
                item1.setDescription(p1.getDescription());
                item1.setImageUrl(p1.getImageUrl());
                item1.setQuantity(4);
                item1.setUnitPrice(p1.getPrice());
                item1.setSubtotal(p1.getPrice().multiply(BigDecimal.valueOf(4)));

                QuoteItemEmbedded item2 = new QuoteItemEmbedded();
                item2.setId(2L);
                item2.setItemType("product");
                item2.setProductId(p2.getId());
                item2.setProductName(p2.getName());
                item2.setDescription(p2.getDescription());
                item2.setImageUrl(p2.getImageUrl());
                item2.setQuantity(1);
                item2.setUnitPrice(p2.getPrice());
                item2.setSubtotal(p2.getPrice());

                QuoteItemEmbedded itemLabor = new QuoteItemEmbedded();
                itemLabor.setId(3L);
                itemLabor.setItemType("labor");
                itemLabor.setProductName("Instalación y configuración de 4 puntos de cámara + DVR");
                itemLabor.setDescription("Instalación y configuración de 4 puntos de cámara + DVR");
                itemLabor.setQuantity(1);
                itemLabor.setUnitPrice(new BigDecimal("240000"));
                itemLabor.setSubtotal(new BigDecimal("240000"));

                qReal.setItems(List.of(item1, item2, itemLabor));
                qReal.setTotal(item1.getSubtotal().add(item2.getSubtotal()).add(itemLabor.getSubtotal()));
                qReal.setCreatedAt(Instant.now().minusSeconds(86400));
                qReal.setUpdatedAt(Instant.now().minusSeconds(86400));
                quoteRepository.save(qReal);

                QuoteDocument qDemo = new QuoteDocument();
                qDemo.setId(sequenceGenerator.generateSequence(QuoteDocument.SEQUENCE_NAME));
                qDemo.setMode("DEMO");
                qDemo.setStatus("COMPLETED");
                qDemo.setClientName("Clínica Médica del Cesar");
                qDemo.setClientInfo("800.192.331-4");
                qDemo.setClientPhone("318 776 1120");
                qDemo.setUserId(1L);
                qDemo.setCreatedByName(adminName);

                QuoteItemEmbedded demoItem = new QuoteItemEmbedded();
                demoItem.setId(1L);
                demoItem.setItemType("product");
                demoItem.setProductId(p1.getId());
                demoItem.setProductName(p1.getName());
                demoItem.setDescription(p1.getDescription());
                demoItem.setImageUrl(p1.getImageUrl());
                demoItem.setQuantity(2);
                demoItem.setUnitPrice(p1.getPrice());
                demoItem.setSubtotal(p1.getPrice().multiply(BigDecimal.valueOf(2)));

                qDemo.setItems(List.of(demoItem));
                qDemo.setTotal(demoItem.getSubtotal());
                qDemo.setCreatedAt(Instant.now().minusSeconds(3600));
                qDemo.setUpdatedAt(Instant.now().minusSeconds(3600));
                quoteRepository.save(qDemo);

                log.info("✅ 2 cotizaciones iniciales (1 REAL, 1 DEMO) sembradas en MongoDB");
            }
        }
    }

    private void seedProduct(
            String name,
            String description,
            BigDecimal price,
            int stock,
            int minStock,
            String imageUrl,
            CategoryDocument category) {
        ProductDocument p = new ProductDocument();
        p.setId(sequenceGenerator.generateSequence(ProductDocument.SEQUENCE_NAME));
        p.setName(name);
        p.setDescription(description);
        p.setPrice(price);
        p.setStock(stock);
        p.setMinStock(minStock);
        p.setImageUrl(imageUrl);
        p.setActive(true);
        if (category != null) {
            p.setCategoryId(category.getId());
            p.setCategoryName(category.getName());
        }
        p.setCreatedAt(Instant.now());
        p.setUpdatedAt(Instant.now());
        productRepository.save(p);
    }
}
