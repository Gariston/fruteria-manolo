# GitHub Release Guide

This guide provides instructions for creating and publishing GitHub releases for Frutería Manolo.

## Release Process

### 1. Pre-Release Checklist

Before creating a release, ensure:

- [ ] All tests pass (`npm test`)
- [ ] Code is linted (`npm run lint`)
- [ ] Documentation is updated
- [ ] CHANGELOG.md is updated
- [ ] Version number is updated in package.json
- [ ] Git tag is created
- [ ] Security audit passes (`npm audit`)

### 2. Version Numbering

Follow semantic versioning (MAJOR.MINOR.PATCH):

- **MAJOR**: Breaking changes
- **MINOR**: New features, backwards compatible
- **PATCH**: Bug fixes, backwards compatible

Example: `1.0.0` → `1.0.1` (patch) → `1.1.0` (minor) → `2.0.0` (major)

### 3. Creating a Release

#### Step 1: Update Version

```bash
# Update package.json
npm version patch  # or minor, or major
```

#### Step 2: Update CHANGELOG.md

Add release notes to CHANGELOG.md:

```markdown
## [1.0.1] - 2026-04-08

### Added
- New feature description

### Changed
- Updated existing functionality

### Fixed
- Bug fix description
```

#### Step 3: Commit Changes

```bash
git add .
git commit -m "chore: release v1.0.1"
git push origin main
```

#### Step 4: Create Git Tag

```bash
git tag -a v1.0.1 -m "Release v1.0.1"
git push origin v1.0.1
```

#### Step 5: Create GitHub Release

1. Go to GitHub repository
2. Click "Releases" → "Create a new release"
3. Select the tag you just created
4. Fill in release information:

**Release Title**: `v1.0.1 - Release Name`

**Release Description**:
```markdown
## 🎉 Release v1.0.1

### What's New
- Feature 1 description
- Feature 2 description

### Bug Fixes
- Bug fix 1 description
- Bug fix 2 description

### Documentation
- Updated documentation for X
- Added new guide for Y

### Installation
```bash
npm install fruteria-manolo@1.0.1
```

### Upgrade from v1.0.0
```bash
npm update fruteria-manolo
```

### Breaking Changes
None

### Migration Guide
No migration needed for this release.

### Full Changelog
See [CHANGELOG.md](CHANGELOG.md) for full details.
```

5. Attach assets (if any):
   - Compiled binaries
   - Source code archives
   - Documentation files

6. Click "Publish release"

### 4. Post-Release Tasks

After publishing the release:

- [ ] Update live demo
- [ ] Announce on social media
- [ ] Update documentation website
- [ ] Notify contributors
- [ ] Monitor for issues

## Release Template

Use this template for all releases:

```markdown
## 🎉 Release v{VERSION}

### 🚀 What's New
- **Feature 1**: Description of new feature
- **Feature 2**: Description of new feature

### 🐛 Bug Fixes
- **Bug 1**: Description of bug fix
- **Bug 2**: Description of bug fix

### 📝 Documentation
- Updated documentation for X
- Added new guide for Y

### 🔧 Technical Improvements
- Performance improvement: X% faster
- Security enhancement: Fixed vulnerability
- Code quality: Improved test coverage

### 💥 Breaking Changes
- List any breaking changes here
- Provide migration instructions

### 📦 Installation
```bash
npm install fruteria-manolo@{VERSION}
```

### 🔄 Upgrade from v{PREVIOUS_VERSION}
```bash
npm update fruteria-manolo
```

### 🧪 Testing
- All tests passing: ✅
- Code coverage: {X}%
- Security audit: ✅

### 📊 Metrics
- Lines of code: {X}
- Files changed: {X}
- Contributors: {X}

### 🙏 Acknowledgments
- Thank you to @contributor1 for PR #123
- Thank you to @contributor2 for reporting issue #456

### 📖 Full Changelog
See [CHANGELOG.md](CHANGELOG.md) for complete details.

### 🔗 Links
- [GitHub Repository](https://github.com/your-username/fruteria-manolo)
- [Documentation](https://fruteria-manolo.github.io/docs)
- [Live Demo](https://fruteria-manolo-demo.vercel.app)
```

## Release Types

### Major Release (X.0.0)

For major releases:
- Plan announcement 2 weeks in advance
- Provide migration guide
- Support previous major version for 6 months
- Comprehensive testing required
- Security audit mandatory

### Minor Release (X.Y.0)

For minor releases:
- Announce 1 week in advance
- Update documentation
- Ensure backwards compatibility
- Standard testing required

### Patch Release (X.Y.Z)

For patch releases:
- Can be released immediately
- Focus on bug fixes only
- No breaking changes
- Quick testing cycle

## Automated Release Process

### Using GitHub Actions

Create `.github/workflows/release.yml`:

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build
        run: npm run build
        
      - name: Create Release
        uses: actions/create-release@v1
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        with:
          tag_name: ${{ github.ref }}
          release_name: Release ${{ github.ref }}
          draft: false
          prerelease: false
```

### Using Semantic Release

Install semantic-release:

```bash
npm install --save-dev semantic-release @semantic-release/git @semantic-release/changelog
```

Configure in `.releaserc.json`:

```json
{
  "branches": ["main"],
  "plugins": [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    "@semantic-release/changelog",
    "@semantic-release/npm",
    "@semantic-release/git",
    "@semantic-release/github"
  ]
}
```

## Release Communication

### Announcement Channels

1. **GitHub Release Notes**
   - Primary announcement channel
   - Includes all changes and upgrade instructions

2. **LinkedIn Post**
   - Professional audience
   - Highlight business impact
   - Include technical details

3. **Twitter/X**
   - Quick announcement
   - Link to GitHub release
   - Use project hashtags

4. **Discord/Slack**
   - Community channels
   - Direct communication
   - Q&A opportunity

### Announcement Template

**LinkedIn**:
```
🚀 Excited to announce Frutería Manolo v{VERSION}!

Key highlights:
- Feature 1: Description
- Feature 2: Description
- Bug fixes: X issues resolved

🔗 Release: https://github.com/your-username/fruteria-manolo/releases/tag/v{VERSION}

#WebDevelopment #OpenSource #Release
```

**Twitter**:
```
🎉 Frutería Manolo v{VERSION} is now available!

New features, bug fixes, and improvements.

🔗 https://github.com/your-username/fruteria-manolo/releases/tag/v{VERSION}

#Release #OpenSource #WebDev
```

## Monitoring Post-Release

### Metrics to Track

- Download count
- GitHub stars
- Issue reports
- Pull requests
- Community engagement

### Issue Response

- Respond to issues within 24 hours
- Prioritize critical bugs
- Provide workarounds when possible
- Schedule fixes for next release

## Rollback Procedure

If a release has critical issues:

1. **Immediate Action**
   - Announce issue on all channels
   - Provide workaround
   - Disable affected features if needed

2. **Rollback Plan**
   - Revert to previous version
   - Fix the issue
   - Release patch version

3. **Communication**
   - Explain the issue
   - Provide timeline for fix
   - Apologize for inconvenience

## Security Releases

For security vulnerabilities:

1. **Private Fix**
   - Fix in private branch
   - Security audit
   - Testing

2. **Coordinated Disclosure**
   - Notify maintainers
   - Set disclosure date
   - Prepare patch

3. **Public Release**
   - Release simultaneously
   - Clear communication
   - Upgrade instructions

## Release Schedule

### Planned Releases

- **Major**: Every 6 months
- **Minor**: Every month
- **Patch**: As needed (weekly if required)

### Release Calendar

- Q1: Major release (March)
- Q2: Minor releases (April, May, June)
- Q3: Major release (September)
- Q4: Minor releases (October, November, December)

---

For additional information, see the [Contributing Guide](../CONTRIBUTING.md) and [CHANGELOG.md](../CHANGELOG.md).
