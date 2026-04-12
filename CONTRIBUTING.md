# Contributing to JobPortal

First off, thank you for considering contributing to JobPortal! It's people like you who make this platform better for everyone.

---

## 🌿 Branching Strategy

We follow a structured branching convention to keep our git history clean and readable. Please always branch off `main`.

| Prefix | Use Case | Example |
|--------|----------|---------|
| `feat/` | New functionality or features | `feat/job-alerts` |
| `fix/` | Bug fixes and patches | `fix/upload-error` |
| `docs/` | Documentation changes (README, guides) | `docs/api-reference` |
| `chore/` | Maintenance, dependencies, config | `chore/update-deps` |
| `refactor/` | Code improvements without new features | `refactor/auth-logic` |

### Naming Rules:
- Use **lowercase** only.
- Use **hyphens** to separate words (no camelCase or underscores).
- Keep descriptions short but meaningful.

---

## 🛠️ Pull Request Process

1. **Fork the Repository**: Create your own copy of the project.
2. **Create a Branch**: Use the conventions mentioned above.
3. **Commit Changes**: Use clear, descriptive commit messages.
   - Good: `feat: add email notification for new applications`
   - Bad: `updated files`
4. **Push & PR**: Push to your fork and open a Pull Request against our `main` branch.
5. **Describe Your Work**: In the PR description, explain:
   - What changed?
   - Why was this change necessary?
   - How can it be tested?
6. **Code Review**: A maintainer will review your code. Please address any requested changes promptly.

---

## ✨ Code Style

- We use **TypeScript** for type safety. Ensure your code is free of `any` types where possible.
- Run `npm run lint` before submitting your PR to ensure it matches our project's linting rules.
- Follow the existing design system using `shadcn/ui` and Tailwind CSS.

---

## 🧪 Testing

- Before submitting, manually verify your changes in your local development environment.
- If you're adding a new feature, consider adding or updating relevant tests (if applicable).

---

Thank you for contributing to the future of JobPortal! 🚀
