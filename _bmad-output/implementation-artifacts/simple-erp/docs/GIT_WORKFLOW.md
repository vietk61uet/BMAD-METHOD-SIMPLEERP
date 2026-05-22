# Git Workflow & Branching Strategy

## Overview

This document describes the Git workflow and branching strategy for the Simple ERP project.

## Branching Strategy

We use a simplified Git Flow strategy with the following branches:

### Main Branches

| Branch | Purpose | Protection |
|--------|---------|------------|
| `main` | Production-ready code | Protected, requires PR |
| `develop` | Integration branch for features | Protected, requires PR |

### Supporting Branches

| Branch Prefix | Purpose | Example |
|--------------|---------|---------|
| `feature/*` | New features | `feature/employee-crud` |
| `bugfix/*` | Bug fixes | `bugfix/login-error` |
| `hotfix/*` | Production fixes | `hotfix/critical-security` |
| `release/*` | Release preparation | `release/v1.0.0` |

## Workflow

### 1. Starting a New Feature

```bash
# Ensure you're on develop and it's up to date
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/your-feature-name

# Make your changes
git add .
git commit -m "feat: add employee CRUD operations"

# Push to remote
git push origin feature/your-feature-name
```

### 2. Commit Message Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Test changes
- `chore`: Build process or auxiliary tool changes

**Examples:**
```
feat(employee): add employee creation endpoint

fix(auth): resolve JWT token expiration issue

docs(api): update API documentation for products

refactor(database): optimize employee queries
```

### 3. Creating a Pull Request

1. Push your branch to remote
2. Create PR from your branch to `develop`
3. Fill in the PR template
4. Request review from at least 1 team member
5. Ensure CI checks pass
6. Address review feedback
7. Merge using "Squash and Merge"

### 4. PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing performed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No console warnings/errors
```

## Branch Lifecycle

### Feature Branches

1. Create from `develop`
2. Work on feature
3. Create PR to `develop`
4. After merge, delete branch

### Release Branches

1. Create from `develop` when ready to release
2. Version bump, final testing
3. Merge to `main` and tag
4. Merge back to `develop`
5. Delete release branch

### Hotfix Branches

1. Create from `main`
2. Fix critical issue
3. Merge to both `main` and `develop`
4. Tag new version on `main`
5. Delete hotfix branch

## CI/CD Integration

### On Pull Request
- Run unit tests
- Run integration tests
- Code coverage check
- Linting
- Security scan

### On Merge to Develop
- Deploy to staging environment
- Run smoke tests

### On Merge to Main
- Deploy to production
- Create release notes
- Tag version

## Best Practices

1. **Keep branches short-lived**: Merge features within 1-2 weeks
2. **Pull regularly**: Keep your branch updated with `develop`
3. **Small commits**: Commit early and often
4. **Clear messages**: Write descriptive commit messages
5. **Review promptly**: Respond to PR reviews within 24 hours
6. **Test before push**: Run tests locally before pushing
7. **No direct pushes**: Always use PRs for `main` and `develop`

## Rebasing vs Merging

### When to Rebase
- Updating your feature branch with latest `develop`
- Cleaning up local commits before pushing

```bash
git checkout feature/my-feature
git rebase develop
```

### When to Merge
- Integrating completed features
- Preserving branch history

## Version Tagging

We follow [Semantic Versioning](https://semver.org/):

```bash
# Create annotated tag
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tags
git push origin --tags
```

**Version Format:** `MAJOR.MINOR.PATCH`
- MAJOR: Breaking changes
- MINOR: New features (backward compatible)
- PATCH: Bug fixes

## Troubleshooting

### Merge Conflicts

```bash
# Pull latest changes
git checkout develop
git pull origin develop

# Rebase your branch
git checkout feature/my-feature
git rebase develop

# Resolve conflicts
git add .
git rebase --continue
```

### Undo Last Commit

```bash
# Keep changes
git reset --soft HEAD~1

# Discard changes
git reset --hard HEAD~1
```

### Stash Changes

```bash
# Stash current changes
git stash

# Apply stashed changes
git stash pop

# List stashes
git stash list
```

## Tools & Resources

- [Git Documentation](https://git-scm.com/doc)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Semantic Versioning](https://semver.org/)
- [Git Flow Cheat Sheet](https://danielkummer.github.io/git-flow-cheatsheet/)
