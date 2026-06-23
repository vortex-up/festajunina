"use client";

interface Props {
  onFechar: () => void;
}

export default function ModalPrivacidade({ onFechar }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-amber-600 text-white px-5 py-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛡️</span>
            <h2 className="font-bold text-lg">Política de Privacidade</h2>
          </div>
          <button onClick={onFechar} className="text-white/80 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <div className="p-5 space-y-4 text-sm text-gray-700">
          <section>
            <h3 className="font-bold text-amber-800 mb-1">1. Quais dados coletamos</h3>
            <p>Nome completo e número de telefone dos participantes e seus convidados, registrados voluntariamente para organização da festa junina.</p>
          </section>

          <section>
            <h3 className="font-bold text-amber-800 mb-1">2. Finalidade</h3>
            <p>Os dados são utilizados exclusivamente para coordenação interna do evento: lista de presença, distribuição de itens e organização de barraquinhas.</p>
          </section>

          <section>
            <h3 className="font-bold text-amber-800 mb-1">3. Compartilhamento</h3>
            <p>As informações são visíveis apenas para os organizadores do evento. Não são vendidos, alugados ou compartilhados com terceiros.</p>
          </section>

          <section>
            <h3 className="font-bold text-amber-800 mb-1">4. Armazenamento e prazo</h3>
            <p>Os dados ficam armazenados no Firebase (Google) e serão excluídos após o encerramento do evento. A infraestrutura segue as certificações ISO 27001 e SOC 2.</p>
          </section>

          <section>
            <h3 className="font-bold text-amber-800 mb-1">5. Seus direitos (LGPD — Lei nº 13.709/2018)</h3>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>Confirmar a existência de tratamento dos seus dados</li>
              <li>Acessar seus dados</li>
              <li>Corrigir dados incompletos ou desatualizados</li>
              <li><strong>Solicitar a exclusão dos seus dados</strong> a qualquer momento pelo botão "Solicitar remoção (LGPD)" na lista de membros</li>
              <li>Revogar o consentimento</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-amber-800 mb-1">6. Base legal</h3>
            <p>O tratamento é baseado no <strong>consentimento</strong> (Art. 7º, I da LGPD), prestado no momento do cadastro.</p>
          </section>

          <section>
            <h3 className="font-bold text-amber-800 mb-1">7. Contato</h3>
            <p>Em caso de dúvidas ou para exercer seus direitos, entre em contato com o organizador do evento.</p>
          </section>
        </div>

        <div className="px-5 pb-5">
          <button
            onClick={onFechar}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 rounded-xl transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
