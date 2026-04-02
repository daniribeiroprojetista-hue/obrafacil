/* =============================================
   ObraFácil — app.js
   Lógica principal do aplicativo
   ============================================= */

// ---- ESTADO GLOBAL ----
var tipoAtual = '';
var prazoSelecionado = '';
var ajusteAtual = 0;
var orcamentoAtual = {};

// ---- DADOS SALVOS (localStorage) ----
var fornecedores = carregarLS('obrafacil_fornecedores', ['Leroy Merlin', 'C&C', 'Telhanorte']);
var historico    = carregarLS('obrafacil_historico', []);
var usuario      = carregarLS('obrafacil_usuario', null);
var config       = carregarLS('obrafacil_config', {});
var tabelaPrecos = carregarLS('obrafacil_tabela', {});

// ---- SERVIÇOS POR TIPO ----
var servicosPorTipo = {
  completa: {
    titulo: '🏠 Obra Completa',
    prazoSugerido: '90 dias',
    servicos: [
      { n: 'Fundação e estrutura',       d: 'Pilares, vigas, laje e toda a estrutura de concreto',   p: 350 },
      { n: 'Alvenaria (paredes)',         d: 'Levantamento de paredes em tijolo ou bloco cerâmico',   p: 80  },
      { n: 'Cobertura (telhado)',         d: 'Estrutura de madeira + telha cerâmica ou metálica',     p: 120 },
      { n: 'Instalação elétrica',         d: 'Fiação, tomadas, interruptores, caixa de disjuntores',  p: 90  },
      { n: 'Instalação hidráulica',       d: 'Tubulação de água fria/quente e esgoto completo',       p: 80  },
      { n: 'Reboco interno e externo',    d: 'Chapisco + emboço + reboco nas paredes internas/externas', p: 55 },
      { n: 'Contrapiso',                  d: 'Regularização do piso antes do revestimento',           p: 40  },
      { n: 'Piso (cerâmica/porcelanato)', d: 'Assentamento de piso em toda a área da obra',           p: 70  },
      { n: 'Azulejo (cozinha/banheiro)',  d: 'Revestimento cerâmico nas áreas molhadas',              p: 65  },
      { n: 'Pintura completa',            d: 'Massa corrida + duas demãos de tinta PVA ou acrílico',  p: 35  },
      { n: 'Louças e metais',             d: 'Instalação de vaso, pia, torneiras e chuveiro',         p: 40  }
    ]
  },
  'material-mao': {
    titulo: '🧱 Material + Mão de Obra',
    prazoSugerido: '60 dias',
    servicos: [
      { n: 'Fundação',      d: 'Material (brita, areia, cimento, ferro) + execução completa',       p: 420 },
      { n: 'Paredes',       d: 'Blocos/tijolos + argamassa + assentamento',                          p: 130 },
      { n: 'Laje',          d: 'Lajotas, vigotas, ferragem, escoras + concretagem',                  p: 200 },
      { n: 'Reboco',        d: 'Areia, cimento, cal + chapisco, emboço e reboco',                    p: 95  },
      { n: 'Piso',          d: 'Cerâmica ou porcelanato + cola + rejunte + assentamento',            p: 130 },
      { n: 'Pintura',       d: 'Tinta, massa, lixa + aplicação completa',                            p: 70  },
      { n: 'Elétrica',      d: 'Fios, eletrodutos, caixas, disjuntores + instalação',               p: 150 },
      { n: 'Hidráulica',    d: 'Tubos, conexões, registros, caixas d\'água + instalação',           p: 140 }
    ]
  },
  acabamento: {
    titulo: '🪣 Acabamento (Mão de Obra)',
    prazoSugerido: '30 dias',
    servicos: [
      { n: 'Assentamento de piso',       d: 'Coloca cerâmica, porcelanato ou pedra',                 p: 55  },
      { n: 'Assentamento de azulejo',    d: 'Revestimento cerâmico em parede',                       p: 60  },
      { n: 'Pintura interna',            d: 'Massa corrida + duas demãos de tinta PVA/acrílico',     p: 30  },
      { n: 'Pintura externa',            d: 'Selador + textura ou tinta acrílica',                   p: 38  },
      { n: 'Gesso (forro ou sancas)',    d: 'Gesso liso, placas ou perfis decorativos',              p: 45  },
      { n: 'Instalação de portas',       d: 'Colocar porta pronta com batente e ferragens',          p: 180 },
      { n: 'Instalação de janelas',      d: 'Colocar janela com vedação e arremate',                 p: 150 },
      { n: 'Pastilha',                   d: 'Assentamento de pastilha cerâmica ou de vidro',         p: 75  },
      { n: 'Impermeabilização',          d: 'Laje, box, calçada ou terraço',                         p: 50  },
      { n: 'Rejuntamento',               d: 'Rejuntar piso e azulejo já assentados',                 p: 20  }
    ]
  },
  reparo: {
    titulo: '🔧 Pequenos Reparos',
    prazoSugerido: '7 dias',
    servicos: [
      { n: 'Conserto de goteira',        d: 'Identificar, vedar e impermeabilizar o vazamento',      p: 250 },
      { n: 'Troca de telhas quebradas',  d: 'Remover telhas danificadas e repor novas',              p: 200 },
      { n: 'Reparo de parede trincada',  d: 'Abrir a trinca, vedar com selador e retocar',          p: 180 },
      { n: 'Retocar pintura',            d: 'Lixar, massar e pintar a área danificada',              p: 120 },
      { n: 'Trocar piso quebrado',       d: 'Remover peças quebradas e assentar novas',              p: 160 },
      { n: 'Reparo elétrico',            d: 'Trocar tomada, interruptor, fusível ou cabo',           p: 150 },
      { n: 'Reparo hidráulico',          d: 'Consertar vazamento, trocar registro ou torneira',      p: 180 },
      { n: 'Reboco pontual',             d: 'Rebocar área descascada, com umidade ou rachada',       p: 200 },
      { n: 'Limpeza de calhas',          d: 'Desentupir, limpar e vedar calhas e rufos',             p: 150 },
      { n: 'Assentar cerâmica avulsa',   d: 'Repor peças de piso ou parede soltas ou quebradas',    p: 140 }
    ]
  }
};

// ---- CLÁUSULAS LEGAIS ----
var clausulas = [
  'Este orçamento descreve APENAS os serviços listados acima. Qualquer serviço extra precisa ser combinado por escrito e cobrado à parte (Art. 615 do Código Civil).',
  'O pagamento deve ser feito conforme combinado. Atraso no pagamento gera multa de 2% + juros de 1% ao mês (Código de Defesa do Consumidor, Art. 52).',
  'O pedreiro/empreiteiro não se responsabiliza por serviços executados por terceiros ou por danos causados por uso inadequado da obra.',
  'A obra executada tem garantia de 5 (cinco) anos para defeitos ocultos de solidez e segurança (Art. 618 do Código Civil Brasileiro).',
  'Em caso de abandono de obra sem justificativa, o contratado estará sujeito a indenização proporcional ao prejuízo causado (Art. 616 CC).',
  'Em caso de não pagamento pelo cliente, o profissional pode interromper os serviços após notificação de 48 horas.',
  'Qualquer alteração neste orçamento só tem validade se feita por escrito e assinada pelas duas partes.'
];

// ---- FUNÇÕES AUXILIARES ----
function carregarLS(chave, padrao) {
  try {
    var v = localStorage.getItem(chave);
    return v ? JSON.parse(v) : padrao;
  } catch(e) { return padrao; }
}

function salvarLS(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch(e) {}
}

function formatarDinheiro(valor) {
  return 'R$ ' + parseFloat(valor).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function dataHoje() {
  return new Date().toISOString().slice(0, 10);
}

function dataFormatada(iso) {
  if (!iso) return '';
  var p = iso.split('-');
  return p[2] + '/' + p[1] + '/' + p[0];
}

// ---- NAVEGAÇÃO ----
function mostrarTela(nome, btnEl) {
  document.querySelectorAll('.tela').forEach(function(t) { t.classList.remove('ativa'); });
  var tela = document.getElementById('tela-' + nome);
  if (tela) tela.classList.add('ativa');

  // atualiza nav ativo
  if (btnEl) {
    var navs = btnEl.closest('.nav-bottom');
    if (navs) navs.querySelectorAll('.nav-btn').forEach(function(b) { b.classList.remove('ativo'); });
    btnEl.classList.add('ativo');
  }

  // renderiza dados ao entrar na tela
  if (nome === 'fornecedores') renderFornecedores();
  if (nome === 'historico') renderHistoricoCompleto();
  if (nome === 'config') preencherConfig();
  if (nome === 'tabela') renderTabela();
}

// ---- LOGIN ----
function fazerLogin() {
  var u = document.getElementById('l-user').value.trim();
  var s = document.getElementById('l-senha').value;
  var erro = document.getElementById('login-erro');

  if (!u || !s) {
    erro.style.display = 'block';
    return;
  }
  erro.style.display = 'none';

  usuario = { nome: u, inicial: u[0].toUpperCase() };
  salvarLS('obrafacil_usuario', usuario);
  aplicarUsuario();
  mostrarTela('inicio');
  document.querySelector('#tela-inicio .nav-btn').classList.add('ativo');
  renderHistoricoInicio();
}

function criarConta() {
  var u = document.getElementById('l-user').value.trim() || 'Pedreiro';
  var s = document.getElementById('l-senha').value;
  var erro = document.getElementById('login-erro');

  if (!u || !s) {
    erro.textContent = 'Preencha um nome/email e uma senha para criar a conta.';
    erro.style.display = 'block';
    return;
  }

  usuario = { nome: u, inicial: u[0].toUpperCase() };
  salvarLS('obrafacil_usuario', usuario);
  aplicarUsuario();
  mostrarTela('inicio');
  document.querySelector('#tela-inicio .nav-btn').classList.add('ativo');
  renderHistoricoInicio();
}

function aplicarUsuario() {
  if (!usuario) return;
  document.getElementById('nome-usuario').textContent = usuario.nome;
  document.getElementById('av-inicial').textContent = usuario.inicial;
}

function sair() {
  salvarLS('obrafacil_usuario', null);
  usuario = null;
  mostrarTela('login');
}

// ---- ORÇAMENTO: FLUXO ----
function irParaOrcamento(tipo) {
  tipoAtual = tipo;
  prazoSelecionado = '';
  var info = servicosPorTipo[tipo];
  document.getElementById('titulo-tipo-orc').textContent = info.titulo;
  document.getElementById('titulo-etapa2').textContent = info.titulo;

  // renderiza serviços
  var lista = document.getElementById('lista-servicos');
  lista.innerHTML = '';
  info.servicos.forEach(function(s, i) {
    var div = document.createElement('div');
    div.className = 'opcao-servico';
    div.id = 'srv' + i;
    div.innerHTML =
      '<input type="checkbox" id="chk' + i + '" />' +
      '<div style="flex:1">' +
        '<div class="srv-nome">' + s.n + '</div>' +
        '<div class="srv-desc">' + s.d + '</div>' +
      '</div>' +
      '<span class="preco-est">R$' + getPreco(s.n) + '/m²</span>';
    div.addEventListener('click', function(e) {
      if (e.target.type !== 'checkbox') toggleServico(i);
    });
    lista.appendChild(div);
  });

  // reseta prazo
  document.querySelectorAll('.btn-prazo').forEach(function(b) { b.classList.remove('ativo'); });
  document.getElementById('f-prazo-manual').value = '';
  document.getElementById('prazo-selecionado').style.display = 'none';
  prazoSelecionado = '';

  document.getElementById('f-data').value = dataHoje();
  document.getElementById('aviso-servico').style.display = 'none';

  // reseta ajuste
  ajusteAtual = 0;
  document.querySelectorAll('.btn-ajuste').forEach(function(b){b.classList.remove('ativo');});
  var btnZero = document.querySelector('.btn-ajuste.btn-zero');
  if (btnZero) btnZero.classList.add('ativo');
  var manualEl = document.getElementById('f-ajuste-manual');
  if (manualEl) manualEl.value = '';
  var prevEl = document.getElementById('ajuste-preview');
  if (prevEl) prevEl.style.display = 'none';

  mostrarTela('orcamento');
  irEtapa1();
}

function toggleServico(i) {
  var chk = document.getElementById('chk' + i);
  var div = document.getElementById('srv' + i);
  chk.checked = !chk.checked;
  div.classList.toggle('selecionado', chk.checked);
}

function irEtapa1() {
  document.getElementById('etapa-cliente').style.display = 'block';
  document.getElementById('etapa-servico').style.display = 'none';
  document.getElementById('etapa-resultado').style.display = 'none';
  setStep(1);
}

function irEtapa2() {
  document.getElementById('etapa-cliente').style.display = 'none';
  document.getElementById('etapa-servico').style.display = 'block';
  document.getElementById('etapa-resultado').style.display = 'none';
  setStep(2);
}

function setStep(n) {
  for (var i = 1; i <= 3; i++) {
    var el = document.getElementById('s' + i);
    el.className = 'step' + (i < n ? ' ok' : i === n ? ' atual' : '');
  }
}

// ---- PRAZO ----
function selecionarPrazo(btn, valor) {
  // desativa todos os botões
  document.querySelectorAll('.btn-prazo').forEach(function(b) { b.classList.remove('ativo'); });
  btn.classList.add('ativo');
  // limpa campo manual
  document.getElementById('f-prazo-manual').value = '';
  prazoSelecionado = valor;
  mostrarPrazoBadge(valor);
}

function prazoManual(input) {
  // desativa botões rápidos
  document.querySelectorAll('.btn-prazo').forEach(function(b) { b.classList.remove('ativo'); });
  prazoSelecionado = input.value.trim();
  if (prazoSelecionado) {
    mostrarPrazoBadge(prazoSelecionado);
  } else {
    document.getElementById('prazo-selecionado').style.display = 'none';
  }
}

function mostrarPrazoBadge(valor) {
  var el = document.getElementById('prazo-selecionado');
  el.textContent = '⏱️ Prazo: ' + valor;
  el.style.display = 'inline-flex';
}

// ---- GERAR ORÇAMENTO ----
function gerarOrcamento() {
  var info = servicosPorTipo[tipoAtual];
  var selecionados = [];

  info.servicos.forEach(function(s, i) {
    var chk = document.getElementById('chk' + i);
    if (chk && chk.checked) selecionados.push(s);
  });

  if (selecionados.length === 0) {
    document.getElementById('aviso-servico').style.display = 'block';
    return;
  }
  document.getElementById('aviso-servico').style.display = 'none';

  var nome      = document.getElementById('f-nome').value.trim() || 'Cliente';
  var tel       = document.getElementById('f-tel').value.trim();
  var data      = document.getElementById('f-data').value || dataHoje();
  var end       = document.getElementById('f-end').value.trim() || 'A definir';
  var tipoCli   = document.getElementById('f-tipo-cli').value;
  var obs       = document.getElementById('f-obs').value.trim();
  var area      = parseFloat(document.getElementById('f-area').value) || 1;
  var ajuste    = ajusteAtual; // percentual, ex: -10 ou +20
  var prazo     = prazoSelecionado || info.prazoSugerido;

  // calcula valores: tabela personalizada * area * fator de ajuste
  var subtotais = selecionados.map(function(s) {
    var precoBase = getPreco(s.n);
    var base = precoBase * area;
    if (ajuste !== 0) base = base * (1 + ajuste / 100);
    return { n: s.n, d: s.d, v: base };
  });
  var total = subtotais.reduce(function(a, b) { return a + b.v; }, 0);

  // badge de alerta para cliente difícil
  var alertaCli = tipoCli === 'difícil'
    ? '<div class="alerta alerta-amarelo">⚠️ Cliente sinalizado como difícil — todas as cláusulas estão reforçadas abaixo.</div>'
    : tipoCli === 'exigente'
    ? '<div class="alerta alerta-info">ℹ️ Cliente exigente — orçamento detalhado para evitar discussões.</div>'
    : '';

  // monta HTML do resultado
  var html = alertaCli;

  html += '<div class="resultado-card">';
  html += '<h3>📋 Proposta de Serviço</h3>';
  html += '<div class="linha-resultado"><span>👤 Cliente</span><strong>' + nome + '</strong></div>';
  if (tel) html += '<div class="linha-resultado"><span>📱 Telefone</span><strong>' + tel + '</strong></div>';
  html += '<div class="linha-resultado"><span>📅 Data</span><strong>' + dataFormatada(data) + '</strong></div>';
  html += '<div class="linha-resultado"><span>📍 Endereço</span><strong>' + end + '</strong></div>';
  html += '<div class="linha-resultado"><span>📐 Área total</span><strong>' + area + ' m²</strong></div>';
  html += '<div class="linha-resultado"><span>⏱️ Prazo de entrega</span><strong>' + prazo + '</strong></div>';
  if (ajuste !== 0) {
    var ajusteLabel = ajuste > 0 ? '📈 Acréscimo de +' + ajuste + '%' : '📉 Desconto de ' + ajuste + '%';
    html += '<div class="linha-resultado"><span>' + ajusteLabel + '</span><strong style="color:' + (ajuste>0?'#1a6e3a':'#b91c1c') + '">' + (ajuste>0?'+':'') + ajuste + '% sobre os preços</strong></div>';
  }
  if (obs) html += '<div class="linha-resultado"><span>📝 Observações</span><strong>' + obs + '</strong></div>';
  html += '</div>';

  html += '<div class="resultado-card">';
  html += '<h3>🔨 O que está incluído</h3>';
  subtotais.forEach(function(s) {
    html += '<div class="linha-resultado">';
    html += '<span><b style="font-weight:700;color:#1a1a1a">' + s.n + '</b><br><small>' + s.d + '</small></span>';
    html += '<strong>' + formatarDinheiro(s.v) + '</strong>';
    html += '</div>';
  });
  html += '</div>';

  html += '<div class="total-destaque"><span>TOTAL DO ORÇAMENTO</span><strong>' + formatarDinheiro(total) + '</strong></div>';

  html += '<div class="clausulas">';
  html += '<h4>⚖️ Garantias e responsabilidades (Lei Brasileira)</h4><ul>';
  clausulas.forEach(function(c) { html += '<li>' + c + '</li>'; });
  html += '</ul></div>';

  var nomeProf = (config.nome || (usuario ? usuario.nome : 'Profissional'));
  var docProf  = config.doc ? ' — ' + config.doc : '';

  html += '<div class="resultado-card">';
  html += '<h3>✍️ Assinaturas</h3>';
  html += '<p style="font-size:12px;color:#666;margin-bottom:.5rem;">Ao assinar, ambas as partes concordam com os termos acima.</p>';
  html += '<div class="assinatura-area">';
  html += '<div><div class="linha-assinatura">' + nome + '<br>Cliente / Contratante</div></div>';
  html += '<div><div class="linha-assinatura">' + nomeProf + docProf + '<br>Profissional / Contratado</div></div>';
  html += '</div></div>';

  document.getElementById('resultado-final').innerHTML = html;
  document.getElementById('etapa-cliente').style.display = 'none';
  document.getElementById('etapa-servico').style.display = 'none';
  document.getElementById('etapa-resultado').style.display = 'block';
  setStep(3);

  // salva todos os dados necessários para o PDF
  orcamentoAtual = {
    nome: nome, tel: tel, tipo: info.titulo, area: area,
    total: total, data: data, prazo: prazo, end: end,
    obs: obs, tipoCli: tipoCli, subtotais: subtotais,
    nomeProf: (config.nome || (usuario ? usuario.nome : 'Profissional')),
    docProf: config.doc || ''
  };
  historico.unshift({ nome: nome, tipo: info.titulo, area: area, total: total, data: data, prazo: prazo });
  salvarLS('obrafacil_historico', historico.slice(0, 30));
  renderHistoricoInicio();
}

// ---- PDF ----
function gerarPDF() {
  if (typeof window.jspdf === 'undefined') {
    alert('PDF nao disponivel offline. Conecte a internet e tente novamente.');
    return;
  }

  var o = orcamentoAtual;
  var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  var margem = 18;
  var largura = 174; // 210 - 2*18
  var y = 0;

  function novaLinha(espaco) { y += (espaco || 6); }
  function novaPagina() { doc.addPage(); y = 16; }
  function checarPagina(espaco) { if (y + (espaco || 8) > 282) novaPagina(); }

  function titulo(texto, tamanho) {
    checarPagina(10);
    doc.setFontSize(tamanho || 13);
    doc.setFont('helvetica', 'bold');
    doc.text(texto, margem, y);
    novaLinha(7);
  }

  function subtitulo(texto) {
    checarPagina(8);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(texto, margem, y);
    novaLinha(5.5);
  }

  function linha(rotulo, valor) {
    checarPagina(6);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(rotulo + ':', margem, y);
    doc.setFont('helvetica', 'normal');
    var linhas = doc.splitTextToSize(valor, largura - 45);
    doc.text(linhas, margem + 44, y);
    novaLinha(5.5 * linhas.length);
  }

  function linhaDupla(esq, dir) {
    checarPagina(6);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(esq, margem, y);
    doc.setFont('helvetica', 'bold');
    doc.text(dir, 210 - margem, y, { align: 'right' });
    novaLinha(5.5);
  }

  function separador() {
    checarPagina(5);
    doc.setDrawColor(200, 200, 200);
    doc.line(margem, y, 210 - margem, y);
    novaLinha(5);
  }

  function textoSimples(texto, negrito) {
    var linhas = doc.splitTextToSize(texto, largura);
    linhas.forEach(function(l) {
      checarPagina(5.5);
      doc.setFontSize(9.5);
      doc.setFont('helvetica', negrito ? 'bold' : 'normal');
      doc.text(l, margem, y);
      novaLinha(5);
    });
  }

  // ---- CABEÇALHO ----
  doc.setFillColor(29, 40, 80);
  doc.rect(0, 0, 210, 22, 'F');
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('ObraFacil  -  Orcamento Profissional', 105, 13, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Gerado em ' + dataFormatada(o.data), 105, 19, { align: 'center' });
  doc.setTextColor(0, 0, 0);
  y = 30;

  // ---- DADOS DA PROPOSTA ----
  titulo('PROPOSTA DE SERVICO', 12);
  separador();
  linha('Cliente',         o.nome);
  if (o.tel) linha('Telefone',     o.tel);
  linha('Data',            dataFormatada(o.data));
  linha('Endereco da obra', o.end);
  linha('Area total',      o.area + ' m2');
  linha('Prazo de entrega', o.prazo);
  if (o.obs) linha('Observacoes', o.obs);
  novaLinha(4);

  // ---- SERVIÇOS ----
  titulo('O QUE ESTA INCLUIDO NESTE ORCAMENTO', 12);
  separador();
  o.subtotais.forEach(function(s) {
    checarPagina(12);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(s.n, margem, y);
    doc.setFont('helvetica', 'bold');
    doc.text(formatarDinheiro(s.v), 210 - margem, y, { align: 'right' });
    novaLinha(5);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    var desc = doc.splitTextToSize(s.d, largura - 20);
    desc.forEach(function(dl) {
      checarPagina(5);
      doc.text(dl, margem + 3, y);
      novaLinha(4.5);
    });
    doc.setTextColor(0, 0, 0);
    novaLinha(2);
  });

  separador();
  // Total
  checarPagina(12);
  doc.setFillColor(29, 40, 80);
  doc.roundedRect(margem, y - 2, largura, 12, 2, 2, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('TOTAL DO ORCAMENTO', margem + 4, y + 6);
  doc.setFontSize(13);
  doc.text(formatarDinheiro(o.total), 210 - margem - 4, y + 6, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  novaLinha(18);

  // ---- CLÁUSULAS ----
  checarPagina(10);
  titulo('GARANTIAS E RESPONSABILIDADES (LEI BRASILEIRA)', 11);
  separador();
  clausulas.forEach(function(c, i) {
    textoSimples((i + 1) + '. ' + c);
    novaLinha(1.5);
  });
  novaLinha(4);

  // ---- ASSINATURAS ----
  checarPagina(40);
  titulo('ASSINATURAS', 11);
  separador();
  textoSimples('Ao assinar, ambas as partes concordam com todos os termos descritos acima.');
  novaLinha(18);

  var meioEsq = margem + largura * 0.22;
  var meioDir = margem + largura * 0.72;

  doc.setDrawColor(80, 80, 80);
  doc.line(margem, y, meioEsq, y);
  doc.line(meioDir - largura * 0.22, y, 210 - margem, y);
  novaLinha(5);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(o.nome, margem + (meioEsq - margem) / 2, y, { align: 'center' });
  doc.text(o.nomeProf + (o.docProf ? ' - ' + o.docProf : ''), meioDir - largura * 0.11, y, { align: 'center' });
  novaLinha(4.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  doc.text('Cliente / Contratante', margem + (meioEsq - margem) / 2, y, { align: 'center' });
  doc.text('Profissional / Contratado', meioDir - largura * 0.11, y, { align: 'center' });
  doc.setTextColor(0, 0, 0);

  // ---- RODAPÉ ----
  var totalPags = doc.getNumberOfPages();
  for (var p = 1; p <= totalPags; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(160, 160, 160);
    doc.text('ObraFacil  |  Pagina ' + p + ' de ' + totalPags, 105, 292, { align: 'center' });
    doc.setTextColor(0, 0, 0);
  }

  var nomeCli = (o.nome || 'orcamento').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
  doc.save('ObraFacil_' + nomeCli + '.pdf');
}

// ---- PESQUISAR PREÇOS COM IA ----
function pesquisarPrecos() {
  var forns = fornecedores.length > 0 ? fornecedores.join(', ') : 'Leroy Merlin, C&C, Telhanorte';
  var tipo = orcamentoAtual.tipo || 'construção civil';
  alert('Para pesquisar preços com IA, abra uma conversa com o assistente e pergunte:\n\n"Pesquise o preço atual dos materiais para ' + tipo + ' nas lojas: ' + forns + '. Monte uma tabela comparando os preços e destaque o mais barato em cada item."');
}

function novoOrcamento() {
  mostrarTela('inicio');
  document.querySelector('#tela-inicio .nav-btn').classList.add('ativo');
}

// ---- FORNECEDORES ----
function addFornecedor() {
  var v = document.getElementById('f-fornec').value.trim();
  if (!v) return;
  if (fornecedores.length >= 5) { alert('Máximo de 5 fornecedores.'); return; }
  if (fornecedores.indexOf(v) !== -1) { alert('Essa loja já está na lista.'); return; }
  fornecedores.push(v);
  document.getElementById('f-fornec').value = '';
  salvarLS('obrafacil_fornecedores', fornecedores);
  renderFornecedores();
}

function removerFornecedor(i) {
  fornecedores.splice(i, 1);
  salvarLS('obrafacil_fornecedores', fornecedores);
  renderFornecedores();
}

function renderFornecedores() {
  var el = document.getElementById('lista-fornecedores');
  var cont = document.getElementById('cont-fornec');
  if (!el) return;

  if (fornecedores.length === 0) {
    el.innerHTML = '<div class="card-vazio">Nenhuma loja adicionada ainda.</div>';
  } else {
    el.innerHTML = fornecedores.map(function(f, i) {
      return '<span class="fornecedor-tag">🏪 ' + f + ' <span class="remove" onclick="removerFornecedor(' + i + ')">✕</span></span>';
    }).join('');
  }

  if (cont) cont.textContent = fornecedores.length + ' de 5 lojas adicionadas';
}

// ---- HISTÓRICO ----
function renderHistoricoInicio() {
  var el = document.getElementById('lista-historico-inicio');
  if (!el) return;
  if (historico.length === 0) {
    el.innerHTML = '<div class="card-vazio">Nenhum orçamento ainda.<br>Crie o primeiro agora! 👆</div>';
    return;
  }
  el.innerHTML = historico.slice(0, 3).map(function(h) {
    return '<div class="hist-card">' +
      '<div class="hist-card-topo"><strong>' + h.nome + '</strong><span>' + dataFormatada(h.data) + '</span></div>' +
      '<div class="hist-card-info">' + h.tipo + ' · ' + h.area + 'm² · <b>' + formatarDinheiro(h.total) + '</b> · ⏱️ ' + (h.prazo || '—') + '</div>' +
      '</div>';
  }).join('');
}

function renderHistoricoCompleto() {
  var el = document.getElementById('historico-lista');
  if (!el) return;
  if (historico.length === 0) {
    el.innerHTML = '<div class="card-vazio">Nenhum orçamento salvo ainda.</div>';
    return;
  }
  el.innerHTML = historico.map(function(h) {
    return '<div class="hist-card">' +
      '<div class="hist-card-topo"><strong>' + h.nome + '</strong><span>' + dataFormatada(h.data) + '</span></div>' +
      '<div class="hist-card-info">' + h.tipo + ' · ' + h.area + 'm² · <b>' + formatarDinheiro(h.total) + '</b> · ⏱️ ' + (h.prazo || '—') + '</div>' +
      '</div>';
  }).join('');
}

// ---- CONFIG ----
function preencherConfig() {
  if (config.nome)        document.getElementById('c-nome').value = config.nome;
  if (config.tel)         document.getElementById('c-tel').value = config.tel;
  if (config.doc)         document.getElementById('c-doc').value = config.doc;
  if (config.cidade)      document.getElementById('c-cidade').value = config.cidade;
  if (config.espec)       document.getElementById('c-espec').value = config.espec;
  if (config.valorPadrao) document.getElementById('c-valor-padrao').value = config.valorPadrao;
}

function salvarConfig() {
  config = {
    nome:        document.getElementById('c-nome').value.trim(),
    tel:         document.getElementById('c-tel').value.trim(),
    doc:         document.getElementById('c-doc').value.trim(),
    cidade:      document.getElementById('c-cidade').value.trim(),
    espec:       document.getElementById('c-espec').value,
    valorPadrao: document.getElementById('c-valor-padrao').value
  };
  salvarLS('obrafacil_config', config);

  if (config.nome) {
    if (usuario) {
      usuario.nome = config.nome;
      usuario.inicial = config.nome[0].toUpperCase();
      salvarLS('obrafacil_usuario', usuario);
      aplicarUsuario();
    }
  }
  alert('✅ Dados salvos com sucesso!');
}

// ---- TABELA DE PREÇOS ----
var tabelaGrupos = [
  {
    titulo: 'Obra Completa',
    servicos: ['Fundação e estrutura','Alvenaria (paredes)','Cobertura (telhado)','Instalação elétrica','Instalação hidráulica','Reboco interno e externo','Contrapiso','Piso (cerâmica/porcelanato)','Azulejo (cozinha/banheiro)','Pintura completa','Louças e metais']
  },
  {
    titulo: 'Material + Mão de Obra',
    servicos: ['Fundação','Paredes','Laje','Reboco','Piso','Pintura','Elétrica','Hidráulica']
  },
  {
    titulo: 'Acabamento',
    servicos: ['Assentamento de piso','Assentamento de azulejo','Pintura interna','Pintura externa','Gesso (forro ou sancas)','Instalação de portas','Instalação de janelas','Pastilha','Impermeabilização','Rejuntamento']
  },
  {
    titulo: 'Pequenos Reparos',
    servicos: ['Conserto de goteira','Troca de telhas quebradas','Reparo de parede trincada','Retocar pintura','Trocar piso quebrado','Reparo elétrico','Reparo hidráulico','Reboco pontual','Limpeza de calhas','Assentar cerâmica avulsa']
  }
];

// mapa de valores padrão (igual ao servicosPorTipo)
var tabelaPadrao = {
  'Fundação e estrutura':350,'Alvenaria (paredes)':80,'Cobertura (telhado)':120,
  'Instalação elétrica':90,'Instalação hidráulica':80,'Reboco interno e externo':55,
  'Contrapiso':40,'Piso (cerâmica/porcelanato)':70,'Azulejo (cozinha/banheiro)':65,
  'Pintura completa':35,'Louças e metais':40,
  'Fundação':420,'Paredes':130,'Laje':200,'Reboco':95,'Piso':130,'Pintura':70,
  'Elétrica':150,'Hidráulica':140,
  'Assentamento de piso':55,'Assentamento de azulejo':60,'Pintura interna':30,
  'Pintura externa':38,'Gesso (forro ou sancas)':45,'Instalação de portas':180,
  'Instalação de janelas':150,'Pastilha':75,'Impermeabilização':50,'Rejuntamento':20,
  'Conserto de goteira':250,'Troca de telhas quebradas':200,'Reparo de parede trincada':180,
  'Retocar pintura':120,'Trocar piso quebrado':160,'Reparo elétrico':150,
  'Reparo hidráulico':180,'Reboco pontual':200,'Limpeza de calhas':150,'Assentar cerâmica avulsa':140
};

function getPreco(nome) {
  return (tabelaPrecos[nome] !== undefined && tabelaPrecos[nome] !== null)
    ? tabelaPrecos[nome]
    : tabelaPadrao[nome];
}

function renderTabela() {
  var el = document.getElementById('tabela-grupos');
  if (!el) return;

  var html = '';
  tabelaGrupos.forEach(function(grupo) {
    html += '<div class="tabela-grupo">';
    html += '<div class="tabela-grupo-titulo">' + grupo.titulo + '</div>';
    grupo.servicos.forEach(function(srv) {
      var val = getPreco(srv);
      var isRep = grupo.titulo === 'Pequenos Reparos';
      var unit  = isRep ? 'R$/serviço' : 'R$/m²';
      var srvId = 'tp_' + srv.replace(/[^a-z0-9]/gi,'_');
      html += '<div class="tabela-item">';
      html += '<div class="tabela-item-nome">' + srv + '</div>';
      html += '<div class="tabela-item-direita">';
      html += '<span class="tabela-unit">' + unit + '</span>';
      html += '<input class="tabela-input" type="number" id="' + srvId + '" value="' + val + '" min="0" />';
      html += '</div></div>';
    });
    html += '</div>';
  });

  el.innerHTML = html;
  document.getElementById('tabela-msg-salvo').style.display = 'none';
}

function salvarTabela() {
  tabelaGrupos.forEach(function(grupo) {
    grupo.servicos.forEach(function(srv) {
      var srvId = 'tp_' + srv.replace(/[^a-z0-9]/gi,'_');
      var el = document.getElementById(srvId);
      if (el) {
        var v = parseFloat(el.value);
        tabelaPrecos[srv] = isNaN(v) ? tabelaPadrao[srv] : v;
      }
    });
  });
  salvarLS('obrafacil_tabela', tabelaPrecos);
  var msg = document.getElementById('tabela-msg-salvo');
  msg.style.display = 'block';
  setTimeout(function() { msg.style.display = 'none'; }, 3000);
}

function resetarTabela() {
  if (!confirm('Voltar todos os valores para o padrão?')) return;
  tabelaPrecos = {};
  salvarLS('obrafacil_tabela', tabelaPrecos);
  renderTabela();
}

// ---- AJUSTE DE PREÇO ----
function mudarAjuste(pct) {
  ajusteAtual = pct;
  document.querySelectorAll('.btn-ajuste').forEach(function(b){b.classList.remove('ativo');});
  var manual = document.getElementById('f-ajuste-manual');
  if (manual) manual.value = '';
  // ativa botão correspondente
  document.querySelectorAll('.btn-ajuste').forEach(function(b){
    var label = b.textContent.replace('%','').replace('+','').trim();
    if (parseFloat(label) === pct) b.classList.add('ativo');
  });
  atualizarPreviewAjuste();
}

function ajusteManual(input) {
  var v = parseFloat(input.value);
  ajusteAtual = isNaN(v) ? 0 : v;
  document.querySelectorAll('.btn-ajuste').forEach(function(b){b.classList.remove('ativo');});
  atualizarPreviewAjuste();
}

function atualizarPreviewAjuste() {
  var el = document.getElementById('ajuste-preview');
  if (!el) return;
  var area = parseFloat(document.getElementById('f-area').value) || 0;
  if (ajusteAtual === 0 || area === 0) { el.style.display = 'none'; return; }
  // calcula total estimado dos serviços selecionados
  var info = servicosPorTipo[tipoAtual];
  if (!info) { el.style.display = 'none'; return; }
  var totalBase = 0;
  info.servicos.forEach(function(s, i){
    var chk = document.getElementById('chk'+i);
    if (chk && chk.checked) totalBase += getPreco(s.n) * area;
  });
  if (totalBase === 0) { el.style.display = 'none'; return; }
  var totalAjustado = totalBase * (1 + ajusteAtual / 100);
  var diff = totalAjustado - totalBase;
  var sinal = diff >= 0 ? '+' : '';
  var cor = ajusteAtual > 0 ? '#1a6e3a' : ajusteAtual < 0 ? '#b91c1c' : '#555';
  var bg  = ajusteAtual > 0 ? '#eafbef' : ajusteAtual < 0 ? '#fef2f2' : '#f5f5f5';
  el.style.display = 'block';
  el.style.background = bg;
  el.style.color = cor;
  el.innerHTML =
    (ajusteAtual > 0 ? '📈' : '📉') + ' Ajuste de <strong>' + (ajusteAtual > 0 ? '+' : '') + ajusteAtual + '%</strong>' +
    ' &nbsp;·&nbsp; ' + sinal + formatarDinheiro(diff) +
    ' &nbsp;·&nbsp; Total estimado: <strong>' + formatarDinheiro(totalAjustado) + '</strong>';
}

// ---- INIT ----
(function init() {
  renderFornecedores();
  renderHistoricoInicio();

  if (usuario) {
    aplicarUsuario();
    mostrarTela('inicio');
    document.querySelector('#tela-inicio .nav-btn').classList.add('ativo');
  } else {
    mostrarTela('login');
  }
})();
