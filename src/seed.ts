import type { WeddingData } from './types'
import { now } from './utils'

const t = now()

export function createSeed(): WeddingData {
  return {
    version: 1,
    updatedAt: t,
    settings: {
      coupleNames: 'Gabriel & Amanda',
      weddingDate: '2028-10-08',
      city: 'Fortaleza (CE)',
      budgetTotal: 30000,
      guestGoal: 150,
      theme: 'auto',
    },
    categories: [
      { id: 'cat-local', name: 'Local e buffet' },
      { id: 'cat-cerimonia', name: 'Cerimônia (igreja)' },
      { id: 'cat-cerimonial', name: 'Cerimonialista' },
      { id: 'cat-foto', name: 'Fotografia' },
      { id: 'cat-filme', name: 'Filmagem' },
      { id: 'cat-musica', name: 'Música' },
      { id: 'cat-decor', name: 'Decoração e flores' },
      { id: 'cat-traje', name: 'Trajes e beleza' },
      { id: 'cat-convite', name: 'Convites' },
      { id: 'cat-outros', name: 'Outros' },
    ],
    statuses: [
      { id: 'st-pesquisar', name: 'A pesquisar', color: '#8a8580', closed: false },
      { id: 'st-confirmar', name: 'A confirmar', color: '#d4a24c', closed: false },
      { id: 'st-negociando', name: 'Negociando', color: '#4f8a9e', closed: false },
      { id: 'st-fechado', name: 'Fechado', color: '#6b6fb0', closed: true },
      { id: 'st-completo', name: 'Completo', color: '#6c9a6b', closed: true },
    ],
    expenses: [
      {
        id: 'exp-local',
        title: 'Restaurante (pacote festa 150 pessoas)',
        categoryId: 'cat-local',
        statusId: 'st-confirmar',
        value: 12000,
        paid: 0,
        quotes: [],
        notes: 'Opção principal de local.',
        updatedAt: t,
      },
    ],
    goals: [
      { id: 'goal-conv', title: 'Lista de convidados com no máximo 150 pessoas', target: 150, current: 0, link: 'guests', limit: true, unit: 'pessoas', deadline: '2027-06-30', notes: '', updatedAt: t },
      { id: 'goal-orc', title: 'Fechar tudo dentro de R$ 30 mil', target: 30000, current: 0, link: 'committed', limit: true, unit: 'R$', deadline: '2028-10-08', notes: '', updatedAt: t },
    ],
    tasks: [
      { id: 'tk-1', title: 'Fechar o local da festa (restaurante)', done: false, due: '2027-03-31', categoryId: 'cat-local', owner: 'Ambos', notes: '', updatedAt: t },
      { id: 'tk-2', title: 'Reservar a igreja', done: false, due: '2027-03-31', categoryId: 'cat-cerimonia', owner: 'Ambos', notes: '', updatedAt: t },
      { id: 'tk-3', title: 'Escolher e fechar cerimonialista', done: false, due: '2027-05-31', categoryId: 'cat-cerimonial', owner: 'Ambos', notes: '', updatedAt: t },
      { id: 'tk-4', title: 'Fechar fotógrafo', done: false, due: '2027-06-30', categoryId: 'cat-foto', owner: 'Amanda', notes: '', updatedAt: t },
      { id: 'tk-5', title: 'Fechar filmmaker', done: false, due: '2027-08-31', categoryId: 'cat-filme', owner: 'Amanda', notes: '', updatedAt: t },
      { id: 'tk-6', title: 'Fechar música (cerimônia e festa)', done: false, due: '2027-10-31', categoryId: 'cat-musica', owner: 'Amanda', notes: '', updatedAt: t },
      { id: 'tk-7', title: 'Fechar a lista final de convidados', done: false, due: '2027-06-30', categoryId: '', owner: 'Ambos', notes: '', updatedAt: t },
      { id: 'tk-8', title: 'Enviar save the date', done: false, due: '2028-04-08', categoryId: 'cat-convite', owner: 'Ambos', notes: '', updatedAt: t },
      { id: 'tk-9', title: 'Enviar convites', done: false, due: '2028-07-08', categoryId: 'cat-convite', owner: 'Ambos', notes: '', updatedAt: t },
      { id: 'tk-10', title: 'Cobrar confirmações de presença', done: false, due: '2028-09-08', categoryId: '', owner: 'Ambos', notes: '', updatedAt: t },
    ],
    groups: [
      { id: 'grp-cerimonia', name: 'Vai para a cerimônia', color: '#6b6fb0' },
      { id: 'grp-festa', name: 'Vai para a festa', color: '#c9785d' },
    ],
    priorities: [
      { id: 'pri-1', name: 'Essencial', color: '#9d4a5c' },
      { id: 'pri-2', name: 'Importante', color: '#d4a24c' },
      { id: 'pri-3', name: 'Se couber', color: '#8a8580' },
    ],
    guests: [],
    haves: [
      { id: 'hv-igreja', title: 'Igreja', have: false, detail: '', notes: '', updatedAt: t },
      { id: 'hv-local', title: 'Local da festa', have: false, detail: 'Restaurante, pacote para 150 pessoas', notes: '', updatedAt: t },
      { id: 'hv-cerimonialista', title: 'Cerimonialista', have: false, detail: '', notes: '', updatedAt: t },
      { id: 'hv-foto', title: 'Fotógrafo', have: false, detail: '', notes: '', updatedAt: t },
      { id: 'hv-filme', title: 'Filmmaker', have: false, detail: '', notes: '', updatedAt: t },
      { id: 'hv-musica', title: 'Música', have: false, detail: '', notes: '', updatedAt: t },
    ],
  }
}
