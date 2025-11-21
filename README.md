# AI chatbot based on Nuxt UI template

[Nuxt UI](https://ui.nuxt.com/)

[Nuxt UI - Chat Template](https://github.com/nuxt-ui-templates/chat)

## Tech stack

- [Vercel AI SDK](https://ai-sdk.dev/)
  - [OpenAI Provider](https://ai-sdk.dev/providers/ai-sdk-providers/openai)
- [nuxt-auth-utils](https://github.com/atinux/nuxt-auth-utils)
- [Github App](https://docs.github.com/apps)
- [Drizzle ORM](https://orm.drizzle.team/)
- [PostgreSQL](https://www.postgresql.org/)

<details><summary>ER Diagram</summary>

```mermaid
erDiagram
  users ||--o{ chats: ""
  chats ||--o{ messages: ""
  users ||--o{ feedbacks: ""
  messages ||--|| feedbacks: ""

  users {
    string email
    string name
    string avatar
    string username
    enum provider
    string providerId
    timestamp createdAt
  }
  chats {
    string title
    timestamp createdAt
  }
  messages {
    enum role
    jsonb parts
    timestamp createdAt
  }
  feedbacks {
    enum rating
    string comment
    timestamp createdAt
    timestamp updatedAt
  }
```
</details>

## Environment variables

```
# for data persistent
DATABASE_URL=

# LLM
OPENAI_API_KEY=

# RAG url includes endpoint
NUXT_NAIVERAG_URL=

# GitHub App authentication (optional)
NUXT_OAUTH_GITHUB_CLIENT_ID=
NUXT_OAUTH_GITHUB_CLIENT_SECRET=

# Password for nuxt-auth-utils (minimum 32 characters)
NUXT_SESSION_PASSWORD=
```

## Get started

**Install:**
```
pnpm install
```

**Setup database:**
```
pnpm db:migrate
```

**Development:**
```
pnpm dev
```

**Production:**
```
pnpm build
```
