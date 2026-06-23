export interface Membro {
  id: string;
  nome: string;
  telefone: string;
  convidados: Convidado[];
  criadoEm: string;
  lgpdConsentimento: boolean;
  lgpdConsentidoEm: string | null;
  solicitacaoRemocao?: boolean;
  solicitacaoRemocaoEm?: string | null;
}

export interface Convidado {
  id: string;
  nome: string;
}

export interface Item {
  id: string;
  nome: string;
  quantidade: string;
  categoria: string;
  reservadoPor: string | null; // memberId
  reservadoPorNome: string | null;
  reservadoEm: string | null;
}

export interface Barraquinha {
  id: string;
  nome: string;
  tipo: string;
  responsavel: string;
  responsavelId: string;
  descricao: string;
  criadoEm: string;
}

export interface Transacao {
  id: string;
  tipo: "entrada" | "saida";
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
  criadoEm: string;
}
