# Component Documentation

## Frontend Components

### Architecture Overview

Frutería Manolo uses a component-based architecture where HTML components are loaded dynamically via JavaScript. This approach provides:

- **Modularity**: Each section is an independent file
- **Maintainability**: Easy to update individual sections
- **Performance**: Components load asynchronously
- **Scalability**: New components can be added easily

## Component Structure

```
components/
├── header.html           # Navigation and user menu
├── hero.html             # Landing section with CTA
├── products.html         # Product catalog
├── benefits.html         # Business benefits
├── promotions.html       # Special offers
├── contact.html          # Contact form
├── footer.html           # Footer information
└── auth-modals.html      # Authentication modals
```

## Component Details

### Header Component (`header.html`)

**Purpose**: Main navigation and user authentication menu

**Features**:
- Logo and brand navigation
- Responsive menu for mobile devices
- User authentication dropdown
- Google OAuth integration

**Dependencies**:
- TailwindCSS for styling
- Font Awesome for icons
- JavaScript for dropdown functionality

**Usage**:
```html
<!-- Automatically loaded by script.js -->
<div id="app">
  <!-- header.html content -->
</div>
```

**Customization**:
- Update logo in `<img>` tag
- Modify navigation links in `<nav>` section
- Change user menu items in dropdown

### Hero Component (`hero.html`)

**Purpose**: Main landing section with call-to-action

**Features**:
- Hero image/background
- Main value proposition
- Call-to-action buttons
- Responsive layout

**Customization**:
- Update hero image URL
- Change headline text
- Modify CTA button text and links
- Adjust color scheme

### Products Component (`products.html`)

**Purpose**: Display product catalog

**Features**:
- Grid layout for products
- Product cards with images
- Price display in Euros
- Category organization

**Product Categories**:
- Fruits (Frutas)
- Vegetables (Verduras)
- Prepared Salads (Ensaladas)

**Adding New Products**:
```html
<div class="product-card">
  <i class="fas fa-apple-whole"></i>
  <h3>Product Name</h3>
  <p>Description text</p>
  <span class="price">€X.XX/kg</span>
</div>
```

**Customization**:
- Add product cards to respective category sections
- Update prices and descriptions
- Change icons using Font Awesome classes

### Benefits Component (`benefits.html`)

**Purpose**: Highlight business advantages

**Features**:
- Feature cards with icons
- Benefit descriptions
- Responsive grid layout

**Customization**:
- Update benefit titles and descriptions
- Change icons
- Modify color scheme

### Promotions Component (`promotions.html`)

**Purpose**: Display special offers and promotions

**Features**:
- Promotion banners
- Limited-time offers
- Call-to-action buttons

**Customization**:
- Update promotion text
- Change promotion images
- Modify offer details

### Contact Component (`contact.html`)

**Purpose**: Contact form and business information

**Features**:
- Intelligent contact form
- Authentication-aware fields
- Real-time validation
- Error handling with notifications

**Form Behavior**:
- **Authenticated users**: Only message field required
- **Unauthenticated users**: Name, email, and message required

**Customization**:
- Update contact information
- Change form fields
- Modify validation rules
- Update business details

### Footer Component (`footer.html`)

**Purpose**: Footer with links and information

**Features**:
- Navigation links
- Social media links
- Business information
- Copyright notice

**Customization**:
- Update business information
- Change social media links
- Modify navigation links
- Update copyright year

### Auth Modals Component (`auth-modals.html`)

**Purpose**: Authentication modals for login and registration

**Features**:
- Login modal
- Registration modal
- Google OAuth button
- Form validation
- Error handling

**Modal Types**:
- **Login Modal**: Email/password authentication
- **Registration Modal**: New user registration
- **Google OAuth**: Third-party authentication

**Customization**:
- Update modal styling
- Change form fields
- Modify validation messages
- Update OAuth configuration

## Component Loading System

### Dynamic Loading Process

```javascript
// In script.js
async function loadComponents() {
    const components = [
        'components/header.html',
        'components/hero.html',
        // ... other components
    ];
    
    for (const component of components) {
        const response = await fetch(`${component}?t=${timestamp}`);
        const html = await response.text();
        app.innerHTML += html;
    }
}
```

### Cache-Busting

Components include a timestamp parameter to prevent caching:
```javascript
const timestamp = new Date().getTime();
const response = await fetch(`${component}?t=${timestamp}`);
```

## Component Styling

### TailwindCSS Classes

Components use TailwindCSS utility classes for styling:

```html
<!-- Example component styling -->
<div class="max-w-6xl mx-auto px-4 py-8">
  <div class="bg-white rounded-lg shadow-lg p-6">
    <h3 class="text-xl font-semibold text-gray-900">
      Component Title
    </h3>
  </div>
</div>
```

### Custom CSS

Additional custom styles in `css/styles.css`:
```css
.fade-in {
    animation: fadeIn 0.5s ease-in;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}
```

## Component Interactions

### JavaScript Integration

Components interact with JavaScript functions:

```javascript
// Contact form initialization
initContactForm();

// Authentication system
initAuthSystem();

// Smooth scrolling
initSmoothScrolling();
```

### Event Handling

Components include event listeners:
```javascript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
});
```

## Best Practices

### Component Development

1. **Keep components focused**: Each component should have a single responsibility
2. **Use semantic HTML**: Proper use of HTML5 semantic elements
3. **Responsive design**: Test on multiple screen sizes
4. **Accessibility**: Include proper ARIA labels and alt text
5. **Performance**: Optimize images and minimize CSS

### Naming Conventions

- **Files**: kebab-case (`header.html`, `contact-form.html`)
- **IDs**: camelCase (`contactForm`, `userMenuBtn`)
- **Classes**: kebab-case (`product-card`, `nav-link`)

### Component Organization

```
components/
├── layout/              # Layout components
│   ├── header.html
│   └── footer.html
├── sections/            # Section components
│   ├── hero.html
│   ├── products.html
│   └── contact.html
└── ui/                  # UI components
    └── auth-modals.html
```

## Testing Components

### Manual Testing Checklist

- [ ] Component loads correctly
- [ ] Responsive on mobile devices
- [ ] Accessibility features work
- [ ] Links and buttons function
- [ ] Form validation works
- [ ] Error handling is appropriate

### Automated Testing

```javascript
// Example component test
describe('Header Component', () => {
    it('should load navigation links', () => {
        const header = document.querySelector('header');
        expect(header).not.toBeNull();
    });
});
```

## Performance Optimization

### Lazy Loading

Components can be lazy-loaded for better performance:
```javascript
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            loadComponent(entry.target);
        }
    });
});
```

### Image Optimization

Use optimized images:
```html
<img 
    src="product.webp" 
    alt="Product name" 
    loading="lazy"
    width="300" 
    height="200"
>
```

## Troubleshooting

### Common Issues

**Component not loading**:
- Check file path in `script.js`
- Verify component file exists
- Check browser console for errors

**Styling issues**:
- Verify TailwindCSS is loaded
- Check for CSS conflicts
- Test in different browsers

**JavaScript errors**:
- Check browser console
- Verify function names match
- Check for typos in event listeners

## Future Enhancements

### Planned Improvements

1. **Component Library**: Create reusable component library
2. **Component Testing**: Implement automated component tests
3. **Performance Monitoring**: Add performance tracking
4. **A/B Testing**: Enable component A/B testing
5. **Internationalization**: Add multi-language support

---

For more information, see the [API Documentation](api.md) and [Deployment Guide](deployment.md).
