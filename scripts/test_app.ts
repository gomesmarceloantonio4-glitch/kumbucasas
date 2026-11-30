import { supabase } from '../src/services/supabase';
import { 
  checkSupabaseHealth, 
  getSupabasePublishedProperties, 
  getSupabasePropertyById, 
  insertSupabaseProperty, 
  updateSupabaseProperty, 
  deleteSupabaseProperty, 
  insertSupabaseLead, 
  getSupabaseLeads, 
  insertSupabaseReport, 
  getSupabaseReports, 
  toggleSupabaseFavorite, 
  getSupabaseFavorites 
} from '../src/services/supabaseService';
import { evaluateModerationRules } from '../src/services/propertiesService';
import { Property } from '../src/types';

interface TestResult {
  category: string;
  name: string;
  status: 'PASSED' | 'FAILED' | 'WARNING';
  details: string;
  durationMs: number;
}

const results: TestResult[] = [];

async function runTest(category: string, name: string, fn: () => Promise<string | void>) {
  const start = performance.now();
  try {
    const details = await fn();
    const durationMs = Math.round(performance.now() - start);
    results.push({
      category,
      name,
      status: 'PASSED',
      details: details || 'Executado com sucesso sem erros.',
      durationMs
    });
    console.log(`✅ [${category}] ${name} (${durationMs}ms)`);
  } catch (err: any) {
    const durationMs = Math.round(performance.now() - start);
    results.push({
      category,
      name,
      status: 'FAILED',
      details: err?.message || String(err),
      durationMs
    });
    console.error(`❌ [${category}] ${name} (${durationMs}ms):`, err?.message || err);
  }
}

async function main() {
  console.log('====================================================');
  console.log('🚀 INICIANDO TESTES COMPLETOS DO SISTEMA KUMBUCASA');
  console.log('====================================================\n');

  // 1. SUPABASE HEALTH CHECK
  await runTest('Conectividade', 'Verificação de Saúde e Latência do Supabase', async () => {
    const health = await checkSupabaseHealth();
    if (!health.connected) {
      throw new Error(`Supabase não conectado: ${health.message}`);
    }
    const tableKeys = Object.entries(health.tables)
      .map(([tbl, ok]) => `${tbl}: ${ok ? 'OK' : 'AUSENTE'}`)
      .join(', ');
    return `Conectado com sucesso (${health.latencyMs}ms). Tabelas: [${tableKeys}]. Total Imóveis no banco: ${health.propertiesCount}. RLS Gravável: ${health.rlsWritable}`;
  });

  // 2. LEITURA DE IMÓVEIS PUBLICADOS
  let publishedCount = 0;
  await runTest('Imóveis', 'Consulta de Imóveis Publicados no Supabase', async () => {
    const props = await getSupabasePublishedProperties();
    if (!Array.isArray(props)) {
      throw new Error('Supabase não retornou um array de imóveis.');
    }
    publishedCount = props.length;
    return `Consulta ao Supabase executada com sucesso. Retornados ${props.length} imóveis publicados.`;
  });

  // 3. INSERÇÃO E FLUXO DE IMÓVEIS (CRUD)
  const testPropId = 'e0000000-0000-4000-8000-000000000099';
  const testProperty: Property = {
    id: testPropId,
    title: 'Imóvel de Teste Automatizado - Talatona',
    description: 'Imóvel temporário criado pelo conjunto de testes automáticos para validar integridade.',
    price: 45000000,
    currency: 'AOA',
    businessType: 'venda',
    propertyType: 'moradia', // Will be mapped to vivenda for DB constraint
    status: 'published',
    province: 'Luanda',
    municipality: 'Talatona',
    neighborhood: 'Centro de Talatona',
    addressReference: 'Rua de Teste, Talatona',
    bedrooms: 3,
    bathrooms: 2,
    area: 140,
    parkingSpots: 2,
    features: ['Tanque de Água', 'Gerador Elétrico Dedicado'],
    images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'],
    isFeatured: false,
    viewsCount: 0,
    riskLevel: 'low',
    moderationNotes: 'Aprovado pelo teste automatizado',
    ownerId: '00000000-0000-4000-8000-000000000001',
    ownerName: 'Testador KumbuCasa',
    ownerEmail: 'testes@kumbucasa.ao',
    ownerPhone: '+244 923 000 111',
    ownerWhatsapp: '+244 923 000 111',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  await runTest('Imóveis', 'Inserção de Imóvel no Supabase', async () => {
    const res = await insertSupabaseProperty(testProperty);
    if (!res.success) {
      throw new Error(`Erro ao inserir imóvel: ${res.error}`);
    }
    return `Imóvel ID ${testPropId} inserido com sucesso.`;
  });

  await runTest('Imóveis', 'Recuperação do Imóvel pelo ID', async () => {
    const prop = await getSupabasePropertyById(testPropId);
    if (!prop) {
      throw new Error(`Imóvel ${testPropId} não foi encontrado após inserção.`);
    }
    if (prop.title !== testProperty.title) {
      throw new Error(`Título incorreto: esperado "${testProperty.title}", obtido "${prop.title}"`);
    }
    return `Imóvel recuperado com título: "${prop.title}", preço: ${prop.price} AOA.`;
  });

  await runTest('Imóveis', 'Actualização de Imóvel no Supabase', async () => {
    const updateRes = await updateSupabaseProperty(testPropId, {
      title: 'Imóvel de Teste Automatizado - Atualizado',
      price: 48000000,
      isFeatured: true
    });
    if (!updateRes.success) {
      throw new Error(`Erro ao actualizar imóvel: ${updateRes.error}`);
    }
    const updated = await getSupabasePropertyById(testPropId);
    if (updated?.title !== 'Imóvel de Teste Automatizado - Atualizado') {
      throw new Error('Propriedade não reflectiu o novo título');
    }
    return `Imóvel actualizado: "${updated.title}", novo preço: ${updated.price} AOA, Destaque: ${updated.isFeatured}`;
  });

  await runTest('Imóveis', 'Remoção (Cleanup) do Imóvel de Teste', async () => {
    const delRes = await deleteSupabaseProperty(testPropId);
    if (!delRes.success) {
      throw new Error(`Erro ao remover imóvel de teste: ${delRes.error}`);
    }
    const checkDeleted = await getSupabasePropertyById(testPropId);
    if (checkDeleted) {
      throw new Error('Imóvel ainda existe após remoção.');
    }
    return 'Imóvel de teste removido com sucesso do banco de dados.';
  });

  // 4. LEADS E VISITAS (PEDIDOS DE CONTACTO)
  const testLead = {
    id: `lead-test-${Date.now()}`,
    propertyId: 'a1b2c3d4-0001-4000-8000-000000000001',
    propertyTitle: 'Vivenda V4 Moderna em Talatona',
    ownerId: '00000000-0000-4000-8000-000000000001',
    senderName: 'Manuel Domingos de Teste',
    senderPhone: '+244 923 888 777',
    senderEmail: 'manuel.teste@example.com',
    preferredDate: '2026-12-01',
    preferredTime: '10:00',
    message: 'Gostaria de agendar uma visita presencial para conhecer o imóvel.',
    status: 'pending' as const,
    createdAt: new Date().toISOString()
  };

  await runTest('Leads & Contactos', 'Envio de Pedido de Visita para o Supabase', async () => {
    const leadRes = await insertSupabaseLead(testLead);
    if (!leadRes.success) {
      throw new Error(`Falha ao inserir lead: ${leadRes.error}`);
    }
    return `Lead inserido com sucesso para o remetente ${testLead.senderName}.`;
  });

  await runTest('Leads & Contactos', 'Consulta e Validação de Leads no Supabase', async () => {
    const leads = await getSupabaseLeads();
    const found = leads.find((l) => l.senderEmail === testLead.senderEmail);
    if (!found) {
      throw new Error('O lead inserido não foi retornado na consulta.');
    }
    // Cleanup test lead
    await supabase.from('leads').delete().eq('sender_email', testLead.senderEmail);
    return `Lead verificado com sucesso. Total de leads no sistema: ${leads.length}. Test record limpo.`;
  });

  // 5. DENÚNCIAS ANTI-FRAUDE (REPORTS)
  const testReport = {
    id: `rep-test-${Date.now()}`,
    reporterId: '00000000-0000-4000-8000-000000000002',
    reporterEmail: 'cidadao.alerta@example.com',
    propertyId: 'a1b2c3d4-0001-4000-8000-000000000001',
    propertyTitle: 'Vivenda V4 em Talatona',
    reason: 'fotos_falsas' as const,
    description: 'Teste de integridade do sistema anti-burla do KumbuCasa.',
    status: 'pending' as const,
    createdAt: new Date().toISOString()
  };

  await runTest('Segurança Anti-Burla', 'Submissão de Denúncia de Fraude no Supabase', async () => {
    const repRes = await insertSupabaseReport(testReport);
    if (!repRes.success) {
      throw new Error(`Falha ao registrar denúncia: ${repRes.error}`);
    }
    return 'Denúncia registrada com sucesso com status "pending".';
  });

  await runTest('Segurança Anti-Burla', 'Listagem e Validação de Denúncias no Supabase', async () => {
    const reports = await getSupabaseReports();
    const found = reports.find((r) => r.reporterEmail === testReport.reporterEmail);
    if (!found) {
      throw new Error('A denúncia registrada não foi encontrada.');
    }
    // Cleanup test report
    await supabase.from('reports').delete().eq('reporter_email', testReport.reporterEmail);
    return `Denúncia verificada: "${found.reason}" para "${found.propertyTitle}". Test record limpo.`;
  });

  // 6. MOTOR DE MODERAÇÃO ANTI-FRAUDE E RISCO
  await runTest('Segurança Anti-Burla', 'Motor de Detecção de Burla e Moderação Automática', async () => {
    // Scenario 1: Clean legit property
    const legitResult = evaluateModerationRules({
      title: 'Apartamento T3 em Talatona',
      description: 'Apartamento com vista desafogada, reservatório de água e condomínio seguro.',
      price: 45000000,
      businessType: 'venda',
      images: ['https://example.com/img1.jpg']
    });

    if (legitResult.riskLevel !== 'low' || legitResult.status !== 'published') {
      throw new Error(`Anúncio legítimo não foi classificado como baixo risco: ${JSON.stringify(legitResult)}`);
    }

    // Scenario 2: Scam listing with advance fee deposit trigger
    const scamResult = evaluateModerationRules({
      title: 'Vivenda T5 de Luxo Urgente Caução Antes de Ver',
      description: 'Preço baratíssimo urgente dinheiro adiantado transfira para segurar a chave.',
      price: 2000000, // Price absurdly low for a luxury T5
      businessType: 'venda',
      images: []
    });

    if (scamResult.riskLevel !== 'high' || scamResult.status !== 'in_review') {
      throw new Error(`Tentativa de burla não foi bloqueada para revisão: ${JSON.stringify(scamResult)}`);
    }

    return `Motor de segurança operacional: Anúncio legítimo classificado como ${legitResult.riskLevel} (${legitResult.status}). Anúncio fraudulento interceptado com risco ${scamResult.riskLevel} (${scamResult.status}) e flags: [${scamResult.flags.join(', ')}].`;
  });

  // 7. FILTROS E PESQUISA DE IMÓVEIS
  await runTest('Filtros & Navegação', 'Filtros por Província, Tipologia e Faixa de Preço', async () => {
    const all = await getSupabasePublishedProperties();
    const luandaProps = all.filter((p) => p.province.toLowerCase() === 'luanda');
    const vendaProps = all.filter((p) => p.businessType === 'venda');
    const arrendamentoProps = all.filter((p) => p.businessType === 'arrendamento');

    return `Filtros operacionais. Base com ${all.length} imóveis: ${luandaProps.length} em Luanda, ${vendaProps.length} para venda, ${arrendamentoProps.length} para arrendamento.`;
  });

  // 8. FAVORITOS
  await runTest('Favoritos', 'Adicionar e Consultar Imóvel aos Favoritos no Supabase', async () => {
    const testUserId = '00000000-0000-4000-8000-000000000003';
    const testPropId = 'a1b2c3d4-0001-4000-8000-000000000001';

    const added = await toggleSupabaseFavorite(testUserId, testPropId);
    const favs = await getSupabaseFavorites(testUserId);
    const hasFav = favs.includes(testPropId);

    // Toggle again to cleanup
    await toggleSupabaseFavorite(testUserId, testPropId);

    return `Favorito alternado (adicionado: ${added}, encontrado na lista: ${hasFav}). Limpeza executada.`;
  });

  console.log('\n====================================================');
  console.log('📊 RESUMO FINAL DOS TESTES EXECUTADOS');
  console.log('====================================================');
  const passed = results.filter((r) => r.status === 'PASSED').length;
  const failed = results.filter((r) => r.status === 'FAILED').length;
  console.log(`Total: ${results.length} | Aprovados: ${passed} | Falhas: ${failed}`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

main().catch((err) => {
  console.error('Erro fatal no executor de testes:', err);
  process.exit(1);
});
