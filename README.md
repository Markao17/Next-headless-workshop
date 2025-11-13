# 🧠 Workshop: Introdução ao Next.js com WordPress Headless

Este repositório serve de base para o **Workshop interno de Next.js** na WidgiLabs.  
O objetivo é compreender a **arquitetura moderna do Next.js (App Router)** e a integração com o **WordPress como Headless CMS**, usando a **REST API**.

---

## 🎯 Objetivos de Aprendizagem

Ao final do workshop, deverás conseguir:
- Entender como o Next.js renderiza páginas (Server Components, SSG, SSR, ISR)
- Fazer fetch de dados do WordPress via REST API
- Criar rotas dinâmicas (`/news/[slug]`)
- Usar revalidação incremental (ISR + tags)
- Entender o papel de cada stack (Frontend / Backend / Designer)

---

## 🧩 Stack

- **Next.js 15+** (App Router)
- **Node.js 18+**
- **WordPress 6+** (modo headless local)
- **REST API (`/wp-json/`)**
- **pnpm** (ou npm/yarn)

---

## ⚙️ Setup do Projeto

### 1️⃣ Instalar dependências
```bash
pnpm install
