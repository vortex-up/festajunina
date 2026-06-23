"use client";
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Membro, Item, Barraquinha, Transacao, Convidado } from "@/types";

// ---- MEMBROS ----
export function useMembros() {
  const [membros, setMembros] = useState<Membro[]>([]);
  useEffect(() => {
    const q = query(collection(db, "membros"), orderBy("criadoEm", "asc"));
    return onSnapshot(q, (snap) =>
      setMembros(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Membro)))
    );
  }, []);
  return membros;
}

export async function adicionarMembro(nome: string, telefone: string, lgpdConsentimento: boolean) {
  await addDoc(collection(db, "membros"), {
    nome,
    telefone,
    convidados: [],
    criadoEm: new Date().toISOString(),
    lgpdConsentimento,
    lgpdConsentidoEm: lgpdConsentimento ? new Date().toISOString() : null,
    solicitacaoRemocao: false,
    solicitacaoRemocaoEm: null,
  });
}

export async function solicitarRemocaoLGPD(membroId: string) {
  await updateDoc(doc(db, "membros", membroId), {
    solicitacaoRemocao: true,
    solicitacaoRemocaoEm: new Date().toISOString(),
  });
}

export async function adicionarConvidado(membroId: string, convidados: Convidado[], nome: string) {
  const novoConvidado: Convidado = { id: crypto.randomUUID(), nome };
  await updateDoc(doc(db, "membros", membroId), {
    convidados: [...convidados, novoConvidado],
  });
}

export async function removerConvidado(membroId: string, convidados: Convidado[], convidadoId: string) {
  await updateDoc(doc(db, "membros", membroId), {
    convidados: convidados.filter((c) => c.id !== convidadoId),
  });
}

export async function removerMembro(membroId: string) {
  await deleteDoc(doc(db, "membros", membroId));
}

// ---- ITENS ----
export function useItens() {
  const [itens, setItens] = useState<Item[]>([]);
  useEffect(() => {
    const q = query(collection(db, "itens"), orderBy("categoria", "asc"));
    return onSnapshot(q, (snap) =>
      setItens(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Item)))
    );
  }, []);
  return itens;
}

export async function adicionarItem(dados: Omit<Item, "id" | "reservadoPor" | "reservadoPorNome" | "reservadoEm">) {
  await addDoc(collection(db, "itens"), {
    ...dados,
    reservadoPor: null,
    reservadoPorNome: null,
    reservadoEm: null,
  });
}

export async function reservarItem(itemId: string, membroId: string, membroNome: string) {
  await updateDoc(doc(db, "itens", itemId), {
    reservadoPor: membroId,
    reservadoPorNome: membroNome,
    reservadoEm: new Date().toISOString(),
  });
}

export async function liberarItem(itemId: string) {
  await updateDoc(doc(db, "itens", itemId), {
    reservadoPor: null,
    reservadoPorNome: null,
    reservadoEm: null,
  });
}

export async function removerItem(itemId: string) {
  await deleteDoc(doc(db, "itens", itemId));
}

// ---- BARRAQUINHAS ----
export function useBarraquinhas() {
  const [barraquinhas, setBarraquinhas] = useState<Barraquinha[]>([]);
  useEffect(() => {
    const q = query(collection(db, "barraquinhas"), orderBy("criadoEm", "asc"));
    return onSnapshot(q, (snap) =>
      setBarraquinhas(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Barraquinha)))
    );
  }, []);
  return barraquinhas;
}

export async function adicionarBarraquinha(dados: Omit<Barraquinha, "id" | "criadoEm">) {
  await addDoc(collection(db, "barraquinhas"), {
    ...dados,
    criadoEm: new Date().toISOString(),
  });
}

export async function removerBarraquinha(id: string) {
  await deleteDoc(doc(db, "barraquinhas", id));
}

// ---- FINANCEIRO ----
export function useTransacoes() {
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  useEffect(() => {
    const q = query(collection(db, "transacoes"), orderBy("data", "desc"));
    return onSnapshot(q, (snap) =>
      setTransacoes(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transacao)))
    );
  }, []);
  return transacoes;
}

export async function adicionarTransacao(dados: Omit<Transacao, "id" | "criadoEm">) {
  await addDoc(collection(db, "transacoes"), {
    ...dados,
    criadoEm: new Date().toISOString(),
  });
}

export async function removerTransacao(id: string) {
  await deleteDoc(doc(db, "transacoes", id));
}
