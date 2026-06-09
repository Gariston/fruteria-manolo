# Contributing to Frutería Manolo

Thank you for your interest in contributing to Frutería Manolo! This document provides guidelines and information for contributors.

## / Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Documentation Standards](#documentation-standards)
- [Submitting Changes](#submitting-changes)
- [Areas for Contribution](#areas-for-contribution)
- [Community Guidelines](#community-guidelines)

## / Code of Conduct

### Our Pledge
We are committed to making participation in our project a harassment-free experience for everyone, regardless of level of experience, gender, gender identity and expression, sexual orientation, disability, personal appearance, body size, race, ethnicity, age, religion, or nationality.

### Our Standards
- Use welcoming and inclusive language
- Be respectful of different viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

## / Getting Started

### Prerequisites
- Node.js 14+ and npm
- Python 3+ (for frontend development)
- Git
- Basic knowledge of HTML, CSS, JavaScript
- Familiarity with Node.js/Express (for backend contributions)

### Setup Development Environment

1. **Fork the Repository**
```bash
# Fork on GitHub, then clone your fork
git clone https://github.com/YOUR-USERNAME/fruteria-manolo.git
cd fruteria-manolo
```

2. **Install Dependencies**
```bash
# Backend dependencies
npm install

# Frontend dependencies (if any)
cd frontend
npm install
```

3. **Set Up Environment**
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# Required: JWT_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, EMAIL_CONFIG
```

4. **Start Development Servers**
```bash
# Terminal 1: Backend server
npm run dev

# Terminal 2: Frontend server
cd frontend
python -m http.server 8000
```

## / Development Workflow

### 1. Create an Issue
Before starting work, create an issue to discuss your planned changes:
- Bug reports: Use bug report template
- Feature requests: Use feature request template
- Documentation: Use documentation template

### 2. Create a Branch
```bash
# Create feature branch from main
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/bug-description
```

### 3. Make Changes
- Follow coding standards (see below)
- Write tests for new functionality
- Update documentation as needed

### 4. Test Your Changes
```bash
# Run tests
npm test

# Run linting
npm run lint

# Check code coverage
npm run coverage
```

### 5. Submit Pull Request
- Push to your fork
- Create pull request with clear description
- Link to relevant issues
- Request code review

## / Coding Standards

### / JavaScript Standards

#### ES6+ Features
- Use `const` and `let` instead of `var`
- Use arrow functions for callbacks
- Use template literals for string interpolation
- Use destructuring assignment
- Use async/await instead of Promise chains

```javascript
// Good
const getUserData = async (userId) => {
    const { name, email } = await database.getUser(userId);
    return { name, email };
};

// Avoid
function getUserData(userId) {
    return database.getUser(userId).then(function(user) {
        return {
            name: user.name,
            email: user.email
        };
    });
}
```

#### Function Naming
- Use descriptive names
- Use camelCase for functions and variables
- Use PascalCase for classes and constructors

```javascript
// Good
const calculateTotalPrice = (items) => { /* ... */ };
class UserManagement { /* ... */ }

// Avoid
const calc = (i) => { /* ... */ };
class usermgmt { /* ... */ }
```

#### Error Handling
- Always handle errors appropriately
- Use meaningful error messages
- Log errors for debugging

```javascript
// Good
const sendEmail = async (emailData) => {
    try {
        await emailService.send(emailData);
        return { success: true };
    } catch (error) {
        logger.error('Email sending failed:', error);
        throw new Error(`Failed to send email: ${error.message}`);
    }
};

// Avoid
const sendEmail = (emailData) => {
    emailService.send(emailData);
};
```

### / HTML Standards

#### Semantic HTML
- Use appropriate semantic elements
- Maintain proper heading hierarchy
- Use alt text for images

```html
<!-- Good -->
<section class="products">
    <h2>Our Products</h2>
    <article class="product-card">
        <img src="apple.jpg" alt="Fresh red apples">
        <h3>Organic Apples</h3>
        <p>Fresh apples from local farms</p>
    </article>
</section>

<!-- Avoid -->
<div class="products">
    <div class="title">Our Products</div>
    <div class="product">
        <img src="apple.jpg">
        <div class="product-name">Organic Apples</div>
        <div class="description">Fresh apples from local farms</div>
    </div>
</div>
```

### / CSS Standards

#### TailwindCSS Guidelines
- Use utility classes for styling
- Create component classes for complex layouts
- Maintain consistent spacing and colors

```html
<!-- Good -->
<div class="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
    <h3 class="text-xl font-semibold text-gray-900 mb-4">Product Title</h3>
    <p class="text-gray-600 mb-4">Product description</p>
</div>

<!-- Avoid -->
<div class="container">
    <div class="title">Product Title</div>
    <div class="description">Product description</div>
</div>
```

## / Testing Guidelines

### / Unit Tests
- Write tests for all new functions
- Test both success and error cases
- Use descriptive test names

```javascript
// Good
describe('UserService', () => {
    describe('createUser', () => {
        it('should create user with valid data', async () => {
            const userData = { name: 'John', email: 'john@example.com' };
            const user = await UserService.createUser(userData);
            
            expect(user.id).toBeDefined();
            expect(user.name).toBe(userData.name);
            expect(user.email).toBe(userData.email);
        });

        it('should throw error for duplicate email', async () => {
            const userData = { name: 'John', email: 'existing@example.com' };
            
            await expect(UserService.createUser(userData))
                .rejects.toThrow('Email already exists');
        });
    });
});
```

### / Integration Tests
- Test API endpoints
- Test database operations
- Test email functionality

### / Frontend Tests
- Test user interactions
- Test form validation
- Test responsive behavior

## / Documentation Standards

### / Code Comments
- Use JSDoc for JavaScript functions
- Comment complex logic
- Document API endpoints

```javascript
/**
 * Creates a new user in the database
 * @param {Object} userData - User information
 * @param {string} userData.name - User's full name
 * @param {string} userData.email - User's email address
 * @param {string} [userData.password] - User's password (optional for OAuth users)
 * @returns {Promise<Object>} Created user object
 * @throws {Error} If email already exists
 */
const createUser = async (userData) => {
    // Implementation
};
```

### / API Documentation
- Document all endpoints
- Include request/response examples
- Document error responses

```javascript
/**
 * @api {post} /api/contact Submit contact form
 * @apiName SubmitContact
 * @apiGroup Contact
 * @apiPermission authenticated
 * 
 * @apiParam {string} name Contact person name
 * @apiParam {string} email Contact email address
 * @apiParam {string} message Contact message content
 * 
 * @apiSuccess {Object} response Success response
 * @apiSuccess {string} response.message Success message
 * 
 * @apiError {Object} error Error response
 * @apiError {string} error.message Error description
 */
```

## / Submitting Changes

### / Pull Request Template

```markdown
## Description
Brief description of changes made

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project standards
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
- [ ] No breaking changes (or documented)
```

### / Review Process
1. **Automated Checks**: CI/CD pipeline runs tests and linting
2. **Code Review**: At least one maintainer must review
3. **Testing**: Manual testing of new features
4. **Documentation**: Review documentation updates
5. **Merge**: After all checks pass

## / Areas for Contribution

### / High Priority Areas

#### 1. E-commerce Integration
- Shopping cart functionality
- Payment processing (Stripe, PayPal)
- Order management system
- Inventory tracking

#### 2. Advanced Features
- Real-time chat support
- Product recommendation system
- Customer reviews and ratings
- Multi-language support

#### 3. Performance Optimization
- Image optimization
- Caching strategies
- Database optimization
- Bundle size reduction

#### 4. Mobile App Development
- React Native mobile application
- Push notifications
- Offline functionality
- Device-specific features

### / Medium Priority Areas

#### 1. Analytics and Reporting
- Sales analytics dashboard
- Customer behavior tracking
- Business intelligence reports
- Export functionality

#### 2. Admin Panel
- Product management interface
- Order management system
- Customer management
- Content management system

#### 3. Integration Services
- Social media integration
- Third-party delivery services
- Accounting software integration
- Email marketing integration

### / Low Priority Areas

#### 1. Experimental Features
- AI-powered recommendations
- Voice search functionality
- AR product visualization
- Blockchain integration

#### 2. Community Features
- Customer forums
- Recipe sharing platform
- Community events
- Loyalty programs

## / Community Guidelines

### / Communication Channels
- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: General questions and discussions
- **Discord**: Real-time chat and collaboration
- **Email**: Private questions and support

### / Recognition Program
- **Contributor of the Month**: Highlight top contributors
- **Feature Showcase**: Highlight new features in releases
- **Blog Posts**: Feature contributor stories and tutorials
- **Conference Speaking**: Opportunities for contributors to speak

### / Mentorship Program
- **New Contributors**: Pair experienced contributors with newcomers
- **Code Review Buddies**: Help with pull request reviews
- **Technical Guidance**: Architecture and best practices advice
- **Career Development**: Resume help and interview preparation

## / Release Process

### / Version Management
- Use semantic versioning (MAJOR.MINOR.PATCH)
- Maintain CHANGELOG.md
- Create release notes
- Tag releases properly

### / Deployment
- Automated testing before deployment
- Staging environment testing
- Rollback procedures
- Monitoring and alerting

## / Getting Help

### / Resources
- [Project Wiki](https://github.com/your-username/fruteria-manolo/wiki)
- [API Documentation](docs/api.md)
- [Component Guide](docs/components.md)
- [FAQ](docs/faq.md)

### / Contact
- **Maintainers**: List of project maintainers
- **Community Managers**: For community-related questions
- **Technical Support**: For technical issues

---

## / License

By contributing to this project, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing to Frutería Manolo! Your contributions help make this project better for everyone.
