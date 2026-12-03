import toast from 'react-hot-toast'
import html2pdf from 'html2pdf.js'
import { LOGO_BASE64, WATERMARK_BASE64 } from '../assets/logoBase64'
import { DEFAULT_COMPANY } from '../context/CompanyContext'

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function resolveAssetUrl(url) {
  if (!url) return ''
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`
}

export function generatePDF(quote, items, laborItems = [], action = 'print', companyInfo = null) {
  const company = { ...DEFAULT_COMPANY, ...(companyInfo || {}) }
  const num = String(quote.id || 1).padStart(4, '0')
  const fecha = new Date(quote.created_at || Date.now()).toLocaleDateString('es-CO')

  const logoSrc = company.logoUrl ? resolveAssetUrl(company.logoUrl) : LOGO_BASE64
  const watermarkSrc = company.logoUrl ? resolveAssetUrl(company.logoUrl) : WATERMARK_BASE64
  const ownerDisplay = escapeHtml(company.ownerName || company.businessName || 'Rafael Jácome')
  const businessDisplay = escapeHtml(company.businessName || 'RL Sistemas')
  const taglineDisplay = escapeHtml(company.tagline || 'Cámaras de Seguridad')
  const nitDisplay = escapeHtml(company.nit || '')
  const phonesDisplay = escapeHtml(company.phones || '')
  const cityDisplay = escapeHtml(company.city || '')
  const addressDisplay = escapeHtml(company.address || '')
  const validityDays = Number(company.quoteValidityDays) > 0 ? Number(company.quoteValidityDays) : 2
  const notesHtml = escapeHtml(
    company.quoteNotes || 'Los precios incluyen equipos de alta calidad con garantía directa del fabricante.'
  ).replace(/\n/g, '<br/>')

  const productRows = items
    .map(
      (i, idx) => `
    <tr style="background:${idx % 2 === 0 ? '#fff' : '#f5f5f5'}">
      <td style="text-align:center; padding: 4px;">
        ${
          i.image_url
            ? `<img src="${resolveAssetUrl(i.image_url)}" style="width:36px; height:36px; object-fit:cover; border-radius:4px;" alt="img" />`
            : '<div style="width:36px; height:36px; display:inline-block; background:#f0f0f0; border-radius:4px; line-height:36px; font-size:16px;">📷</div>'
        }
      </td>
      <td>${i.quantity}</td>
      <td>${escapeHtml(i.product_name)}</td>
      <td>$ ${Number(i.unit_price).toLocaleString('es-CO')}</td>
      <td>$ ${Number(i.subtotal).toLocaleString('es-CO')}</td>
    </tr>`
    )
    .join('')

  const laborRows =
    laborItems.length > 0
      ? `
    <tr class="labor-header">
      <td colspan="5">MANO DE OBRA / SERVICIOS DE INSTALACIÓN</td>
    </tr>
    ${laborItems
      .map(
        (l, idx) => `
    <tr style="background:${idx % 2 === 0 ? '#fff8f8' : '#fff0f0'}">
      <td></td>
      <td>${l.qty}</td>
      <td>${escapeHtml(l.description)}</td>
      <td>$ ${Number(l.unitPrice).toLocaleString('es-CO')}</td>
      <td>$ ${Number(l.unitPrice * l.qty).toLocaleString('es-CO')}</td>
    </tr>`
      )
      .join('')}`
      : ''

  const subtotalProductos = items.reduce((s, i) => s + Number(i.subtotal), 0)
  const subtotalLabor = laborItems.reduce((s, l) => s + l.unitPrice * l.qty, 0)
  const total = subtotalProductos + subtotalLabor

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<title>Cotización ${num} - ${businessDisplay}</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { font-family:Arial,Helvetica,sans-serif; font-size:12px; color:#000; background:#fff; padding:18px; }
  .page { max-width:780px; margin:0 auto; position:relative; }
  .watermark {
    position:fixed; top:50%; left:50%;
    transform:translate(-50%,-50%);
    width:480px; height:auto;
    opacity:0.06;
    z-index:0;
    pointer-events:none;
  }
  .content { position:relative; z-index:1; }
  .top-bar {
    background: linear-gradient(135deg, #CC0000, #990000);
    height:6px; border-radius:3px 3px 0 0;
  }
  .header { display:grid; grid-template-columns:1fr 200px; border:2px solid #222; border-top:none; }
  .header-left { display:grid; grid-template-columns:120px 1fr; }
  .logo-box {
    background:#fff; display:flex; align-items:center; justify-content:center;
    padding:6px; border-right:2px solid #222;
  }
  .logo-box img {
    width:108px; height:auto; max-height:100px; object-fit:contain; border-radius:4px;
  }
  .company-info { padding:8px 14px; border-right:2px solid #222; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .company-name { font-size:22px; font-weight:900; color:#111; text-transform:uppercase; text-align:center; letter-spacing:.03em; }
  .company-detail { text-align:center; font-size:11px; color:#333; margin-top:2px; line-height:1.4; }
  .company-phone { text-align:center; font-size:11px; color:#333; margin-top:1px; }
  .company-city  { text-align:center; font-size:11px; font-weight:800; color:#111; margin-top:2px; text-transform:uppercase; }
  .header-right {
    background:#CC0000; display:flex; flex-direction:column;
    align-items:center; justify-content:center; padding:10px;
  }
  .cot-label { font-size:18px; font-weight:900; color:#fff; letter-spacing:3px; text-transform:uppercase; }
  .cot-num   { font-size:44px; font-weight:900; color:#fff; line-height:1; margin-top:2px; }
  .client-table { width:100%; border-collapse:collapse; border:2px solid #222; border-top:none; }
  .client-table td { padding:5px 10px; border:1px solid #bbb; font-size:11px; }
  .client-table .cl { font-weight:800; text-transform:uppercase; background:#f0f0f0; white-space:nowrap; width:90px; letter-spacing:.03em; }
  .client-table .cv { font-size:12px; }
  .client-table .cv-bold { font-size:12px; font-weight:700; }
  .products-table { width:100%; border-collapse:collapse; }
  .products-table th {
    background:#4a7c2e; color:#fff; font-weight:800; font-size:11px;
    text-transform:uppercase; padding:7px 10px; border:1px solid #3d6a25;
    text-align:center; letter-spacing:.04em;
  }
  .products-table th:nth-child(3) { text-align:left; }
  .products-table td { padding:6px 10px; border:1px solid #bbb; font-size:12px; }
  .products-table td:nth-child(2) { text-align:center; width:70px; }
  .products-table td:nth-child(4),
  .products-table td:nth-child(5) { text-align:right; white-space:nowrap; }
  .labor-header td {
    padding:6px 10px; background:#CC0000; color:#fff; font-weight:800;
    font-size:11px; border:1px solid #CC0000; letter-spacing:.05em;
  }
  .bottom-table { width:100%; border-collapse:collapse; border:2px solid #222; border-top:none; }
  .bottom-table td { border:1px solid #bbb; padding:6px 10px; font-size:11px; vertical-align:top; }
  .obs-cell { width:55%; }
  .obs-title { font-weight:900; font-size:10px; text-transform:uppercase; letter-spacing:.05em; }
  .obs-text { margin-top:4px; line-height:1.5; }
  .footer {
    margin-top:0; border:2px solid #222; border-top:none;
    background: linear-gradient(135deg, #CC0000, #990000);
    padding:10px 14px; color:#fff; display:flex;
    justify-content:space-between; align-items:center;
    border-radius:0 0 3px 3px;
  }
  .footer-left { font-size:10px; line-height:1.6; }
  .footer-right { text-align:right; font-size:10px; line-height:1.6; }
  @media print {
    body { padding:8px; }
    .page { max-width:100%; }
    .watermark { position:fixed; }
  }
</style>
</head>
<body>
<div class="page">
  <img class="watermark" src="${watermarkSrc}" alt="" />
  <div class="content">
    <div class="top-bar"></div>
    <div class="header">
      <div class="header-left">
        <div class="logo-box">
          <img src="${logoSrc}" alt="Logo" />
        </div>
        <div class="company-info">
          <div class="company-name">${ownerDisplay}</div>
          ${nitDisplay ? `<div class="company-detail">NIT ${nitDisplay}</div>` : ''}
          ${phonesDisplay ? `<div class="company-phone">📞 ${phonesDisplay}</div>` : ''}
          ${cityDisplay ? `<div class="company-city">${cityDisplay}</div>` : ''}
        </div>
      </div>
      <div class="header-right">
        <div class="cot-label">COTIZACIÓN</div>
        <div class="cot-num">${num}</div>
      </div>
    </div>

    <table class="client-table">
      <tr>
        <td class="cl">Fecha</td>
        <td class="cv">${fecha}</td>
        <td class="cl">C.C o Nit</td>
        <td class="cv">${escapeHtml(quote.client_info || '')}</td>
      </tr>
      <tr>
        <td class="cl">Cliente</td>
        <td class="cv-bold">${escapeHtml(quote.client_name || '')}</td>
        <td class="cl">Teléfono</td>
        <td class="cv">${escapeHtml(quote.client_phone || '')}</td>
      </tr>
      <tr>
        <td class="cl" colspan="2" style="text-align:center;font-size:12px;letter-spacing:.08em">${taglineDisplay.toUpperCase()}</td>
        <td class="cl">Asesor</td>
        <td class="cv-bold">${ownerDisplay.toUpperCase()}</td>
      </tr>
    </table>

    <table class="products-table">
      <thead>
        <tr>
          <th style="width:50px">IMG</th>
          <th style="width:70px">CANTIDAD</th>
          <th style="text-align:left">DESCRIPCIÓN</th>
          <th style="width:130px">VALOR UNITARIO</th>
          <th style="width:130px">VALOR TOTAL</th>
        </tr>
      </thead>
      <tbody>
        ${productRows}
        ${laborRows}
      </tbody>
    </table>

    <table class="bottom-table">
      <tr>
        <td class="obs-cell" rowspan="${subtotalProductos > 0 && subtotalLabor > 0 ? 4 : 3}">
          <div class="obs-title">OBSERVACIONES:</div>
          <div class="obs-text">
            Estimado cliente, recuerde que la COTIZACIÓN tiene vigencia de ${validityDays} ${validityDays === 1 ? 'día' : 'días'}
            y está sujeta a cambios por fluctuación de dólar y disponibilidad del producto.
            <br/><br/>${notesHtml}
          </div>
          ${
            quote.mode === 'DEMO'
              ? '<div style="margin-top:6px;color:#CC0000;font-size:10px;font-weight:700">◎ Cotización de demostración — no genera movimiento de inventario.</div>'
              : ''
          }
        </td>
        ${
          subtotalProductos > 0 && subtotalLabor > 0
            ? `
        <td style="background:#f5f5f5;font-weight:800;text-transform:uppercase;text-align:right;width:120px">SUB TOTAL EQUIPOS</td>
        <td style="text-align:right;font-weight:800;width:120px">$ ${subtotalProductos.toLocaleString('es-CO')}</td>
      </tr>
      <tr>
        <td style="background:#f5f5f5;font-weight:800;text-transform:uppercase;text-align:right">SUB TOTAL M.O.</td>
        <td style="text-align:right;font-weight:800">$ ${subtotalLabor.toLocaleString('es-CO')}</td>
      </tr>
      <tr>`
            : `
        <td style="background:#f5f5f5;font-weight:800;text-transform:uppercase;text-align:right;font-size:12px;width:120px">SUB TOTAL</td>
        <td style="text-align:right;font-weight:800;font-size:12px;width:120px">$ ${total.toLocaleString('es-CO')}</td>
      </tr>
      <tr>`
        }
        <td style="background:#CC0000;color:#fff;font-weight:900;text-transform:uppercase;text-align:right;font-size:14px;letter-spacing:.05em">TOTAL</td>
        <td style="background:#CC0000;color:#fff;font-weight:900;text-align:right;font-size:14px">$ ${total.toLocaleString('es-CO')}</td>
      </tr>
    </table>

    <div class="footer">
      <div class="footer-left">
        ${addressDisplay || cityDisplay ? `📍 ${[addressDisplay, cityDisplay].filter(Boolean).join(' · ')}<br/>` : ''}
        ${phonesDisplay ? `📞 ${phonesDisplay}` : ''}
      </div>
      <div class="footer-right">
        <strong>${businessDisplay.toUpperCase()}</strong><br/>
        ${taglineDisplay}<br/>
        Generado el ${new Date().toLocaleString('es-CO')}
      </div>
    </div>
  </div>
</div>
</body></html>`

  if (action === 'share') {
    toast.loading('Generando PDF...', { id: 'pdf-gen' })
    const element = document.createElement('div')
    element.innerHTML = html
    const opt = {
      margin: [5, 5, 5, 5],
      filename: `Cotizacion-${num}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    }

    html2pdf()
      .from(element)
      .set(opt)
      .output('blob')
      .then((blob) => {
        toast.dismiss('pdf-gen')
        const file = new File([blob], `Cotizacion-${num}.pdf`, { type: 'application/pdf' })
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator
            .share({
              files: [file],
              title: `Cotización ${num}`,
              text: `Hola, adjunto la cotización solicitada COT-${num}.`,
            })
            .catch((err) => console.log('Error sharing:', err))
        } else {
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `Cotizacion-${num}.pdf`
          a.click()
          URL.revokeObjectURL(url)
          toast.success('PDF descargado. Envíalo por WhatsApp o correo.')
        }
      })
      .catch(() => {
        toast.dismiss('pdf-gen')
        toast.error('Error generando PDF')
      })
    return
  }

  const win = window.open('', '_blank')
  if (!win) {
    toast.error('Permite las ventanas emergentes para imprimir la cotización')
    return
  }
  win.document.write(html)
  win.document.close()
  setTimeout(() => win.print(), 700)
}
