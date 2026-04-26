// Jiupter — Formulário de contato
// Configurações
const EMAIL_DESTINO = 'devjpmota@gmail.com';
const NOME_PLANILHA  = 'Leads Jiupter';

function doPost(e) {
  try {
    const dados = JSON.parse(e.postData.contents);

    salvarNaPlanilha(dados);
    enviarEmail(dados);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, erro: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Necessário para o CORS preflight do browser
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, status: 'online' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function salvarNaPlanilha(dados) {
  const ss   = SpreadsheetApp.getActiveSpreadsheet();
  let   aba  = ss.getSheetByName(NOME_PLANILHA);

  // Cria a aba com cabeçalho se não existir
  if (!aba) {
    aba = ss.insertSheet(NOME_PLANILHA);
    aba.appendRow(['Data', 'Nome', 'Email', 'Empresa', 'Desafio', 'Origem']);
    aba.getRange(1, 1, 1, 6).setFontWeight('bold');
  }

  aba.appendRow([
    new Date(),
    dados.nome      || '',
    dados.email     || '',
    dados.empresa   || '',
    dados.desafio   || '',
    dados.origem    || 'www.jiupter.com.br',
  ]);
}

function enviarEmail(dados) {
  const assunto = `🪐 Novo lead Jiupter — ${dados.nome}`;

  const corpo = `
Nova solicitação de auditoria recebida!

Nome:     ${dados.nome}
Email:    ${dados.email}
Empresa:  ${dados.empresa || '—'}
Desafio:  ${dados.desafio}

---
Recebido em: ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
Origem: ${dados.origem || 'www.jiupter.com.br'}
  `.trim();

  const corpoHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 500px;">
      <div style="background: #1B2A4E; padding: 24px; border-radius: 8px 8px 0 0;">
        <h2 style="color: #D4AF37; margin: 0; font-size: 20px;">🪐 Novo lead Jiupter</h2>
        <p style="color: #8892A4; margin: 4px 0 0; font-size: 13px;">Solicitação de auditoria gratuita</p>
      </div>
      <div style="background: #f9f9f9; padding: 24px; border-radius: 0 0 8px 8px; border: 1px solid #e0e0e0;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #666; width: 90px;">Nome</td><td style="padding: 8px 0; font-weight: bold; color: #222;">${dados.nome}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Email</td><td style="padding: 8px 0; color: #1B2A4E;"><a href="mailto:${dados.email}">${dados.email}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Empresa</td><td style="padding: 8px 0; color: #222;">${dados.empresa || '—'}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Desafio</td><td style="padding: 8px 0; color: #222;">${dados.desafio}</td></tr>
        </table>
        <div style="margin-top: 20px; padding: 12px; background: #fff3cd; border-left: 3px solid #D4AF37; border-radius: 4px; font-size: 13px; color: #666;">
          Recebido em ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
        </div>
      </div>
    </div>
  `;

  MailApp.sendEmail({
    to:       EMAIL_DESTINO,
    subject:  assunto,
    body:     corpo,
    htmlBody: corpoHtml,
  });
}
