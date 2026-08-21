# Contributing Guidelines

## How to Contribute

We welcome contributions from the community! Here's how you can help:

### Getting Started

1. Fork the repository
2. Clone your fork locally
3. Create a new branch for your feature
4. Follow the development setup in [GETTING_STARTED.md](GETTING_STARTED.md)

### Development Workflow

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make your changes
# Test thoroughly

# Commit with meaningful messages
git commit -m "Add: description of your changes"

# Push to your fork
git push origin feature/your-feature-name

# Create a Pull Request
```

### Commit Message Convention

Use this format for commit messages:

```
[Type]: Brief description

Optional longer description explaining the changes.

Type can be:
- Add: for new features
- Fix: for bug fixes
- Update: for updates to existing code
- Docs: for documentation
- Refactor: for code refactoring
- Test: for adding/updating tests
```

Examples:
- `Add: QR code validation functionality`
- `Fix: occupancy counter not updating in real-time`
- `Docs: update API documentation`

### Code Style

#### JavaScript

- Use 2 spaces for indentation
- Use semicolons
- Use single quotes for strings
- Use arrow functions when appropriate
- Add comments for complex logic

```javascript
// Good
const getUser = (id) => {
  return db.query('SELECT * FROM users WHERE id = $1', [id]);
};

// Bad
const getUser=(id)=>{
return db.query("SELECT * FROM users WHERE id = $1",[id])
}
```

#### React

- Use functional components with hooks
- Keep components small and focused
- Use meaningful variable names
- Add PropTypes or TypeScript when possible

```javascript
// Good
const SpaceCard = ({ space, onSelect }) => {
  return (
    <div className="space-card">
      <h3>{space.name}</h3>
      <button onClick={() => onSelect(space.id)}>Select</button>
    </div>
  );
};

// Avoid
const SC = ({ s, os }) => {
  return <div><h3>{s.n}</h3></div>;
};
```

#### CSS

- Use BEM naming convention
- Group related styles together
- Use meaningful color values
- Add comments for complex styles

```css
/* Good */
.card {
  background: white;
  border-radius: 8px;
}

.card__title {
  font-size: 18px;
  font-weight: bold;
}

.card__title--highlight {
  color: #1976d2;
}

/* Avoid */
.c { background: white; }
.ct { font-size: 18px; font-weight: bold; }
```

### Testing

```bash
# Run tests
cd backend && npm test
cd frontend && npm test

# Write tests for new features
# Tests should cover:
# - Happy path
# - Error cases
# - Edge cases
```

### Pull Request Process

1. **Update documentation** - If you add new features, update relevant docs
2. **Test thoroughly** - Ensure all tests pass and no regressions
3. **Keep PR focused** - One feature per PR
4. **Write clear description** - Explain what and why
5. **Link related issues** - Use "Closes #123" in PR description
6. **Request review** - Ask maintainers to review

### Areas for Contribution

#### High Priority

- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] User management improvements
- [ ] Email notifications
- [ ] API rate limiting
- [ ] Caching optimization

#### Medium Priority

- [ ] Dark mode for dashboard
- [ ] Internationalization (i18n)
- [ ] Advanced filtering
- [ ] Export to CSV/Excel
- [ ] Bulk operations
- [ ] Custom branding

#### Nice to Have

- [ ] AI-based occupancy prediction
- [ ] Integration with calendar
- [ ] SMS notifications
- [ ] Accessibility improvements
- [ ] Performance monitoring
- [ ] Custom themes

### Reporting Bugs

1. Check if bug already exists
2. Provide clear title
3. Include:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Screenshots if applicable
   - Environment info (OS, browser, Node version)

### Feature Requests

1. Check existing issues
2. Provide clear use case
3. Explain benefits
4. Include examples or mockups
5. Discuss alternatives

### Documentation

Help us improve documentation by:
- Fixing typos and unclear sections
- Adding examples
- Improving screenshots
- Translating to other languages
- Adding troubleshooting guides

### Code Review Guidelines

When reviewing:

- ✅ Check code quality and style
- ✅ Verify tests are included
- ✅ Look for security issues
- ✅ Check performance impact
- ✅ Ensure documentation is updated
- ✅ Test locally if possible

### Community Standards

- Be respectful and inclusive
- Welcome diverse perspectives
- Focus on code, not person
- Help others learn
- Share knowledge generously
- Give credit to contributors

### Questions?

- Check [GETTING_STARTED.md](GETTING_STARTED.md)
- Review existing issues
- Ask in Pull Request discussions
- Email the maintainers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Smart Library! 🎉
