# Security Guide - ProductVision Studio

## 🔐 Overview

This guide explains how to securely configure and deploy ProductVision Studio, including API key management, environment variables, and best practices.

---

## 🔑 API Key Management

### What is the Bria API Key?

The Bria API key allows you to use FIBO image generation through Bria's cloud service. It's used to authenticate your requests to the ComfyUI BRIA API nodes.

### Getting Your API Key

1. Visit https://bria.ai/
2. Sign up for an account
3. Navigate to API section
4. Generate a new API key
5. Copy the key (format: `eyJ0eXBlIjoiY29tZnkiLCJhcGlLZXkiOi...`)

### Securing Your API Key

#### ✅ DO:
- Store in `.env.local` file (gitignored)
- Use environment variables
- Keep separate keys for dev/prod
- Rotate keys regularly
- Limit key permissions

#### ❌ DON'T:
- Commit keys to Git
- Share keys publicly
- Hardcode in source files
- Use same key across projects
- Store in client-side code

---

## 📁 Environment Variables Explained

### `.env.local` (Your Private Config)

This file contains your actual secrets and is **never committed to Git**.

```env
# Your actual configuration
NEXT_PUBLIC_COMFYUI_URL=http://localhost:8188
OLLAMA_URL=http://localhost:11434
NEXT_PUBLIC_BRIA_API_KEY=your_actual_api_key_here
```

**Location**: `productvision-studio/.env.local`  
**Git Status**: ❌ Ignored (in `.gitignore`)  
**Purpose**: Store your actual secrets

### `.env.local.example` (Template)

This file is a **template** showing what variables are needed, without actual secrets.

```env
# Template for other developers
NEXT_PUBLIC_COMFYUI_URL=http://localhost:8188
OLLAMA_URL=http://localhost:11434
NEXT_PUBLIC_BRIA_API_KEY=your_bria_api_key_here
```

**Location**: `productvision-studio/.env.local.example`  
**Git Status**: ✅ Committed (safe to share)  
**Purpose**: Help others set up their own config

### Why Both Files?

1. **`.env.local`**: Your private secrets (gitignored)
2. **`.env.local.example`**: Template for others (committed)

**Workflow**:
```bash
# New developer clones repo
git clone https://github.com/yourusername/productvision-studio

# Copy template to create their own config
cp .env.local.example .env.local

# Edit with their own keys
nano .env.local
```

---

## 🛡️ Security Best Practices

### 1. Environment Variables

#### Server-Side Only (Secure)
```env
# These are NOT exposed to browser
OLLAMA_URL=http://localhost:11434
DATABASE_URL=postgresql://...
SECRET_KEY=abc123...
```

#### Client-Side (Public)
```env
# These ARE exposed to browser (use NEXT_PUBLIC_ prefix)
NEXT_PUBLIC_COMFYUI_URL=http://localhost:8188
NEXT_PUBLIC_BRIA_API_KEY=...  # ⚠️ Visible in browser
```

**Important**: `NEXT_PUBLIC_` variables are embedded in client bundle and visible to users!

### 2. API Key Rotation

Rotate your API keys regularly:

```bash
# 1. Generate new key on Bria dashboard
# 2. Update .env.local
NEXT_PUBLIC_BRIA_API_KEY=new_key_here

# 3. Restart application
npm run dev

# 4. Verify new key works
# 5. Revoke old key on Bria dashboard
```

### 3. Git Security

Verify `.env.local` is gitignored:

```bash
# Check gitignore
cat .gitignore | grep .env

# Should show:
# .env*.local
# .env

# Verify not tracked
git status

# Should NOT show .env.local
```

### 4. Production Deployment

For production (Vercel, Netlify, etc.):

```bash
# Set environment variables in platform dashboard
# Never commit production keys to Git

# Vercel
vercel env add NEXT_PUBLIC_BRIA_API_KEY

# Netlify
netlify env:set NEXT_PUBLIC_BRIA_API_KEY your_key
```

---

## 🔒 Secure Configuration

### Development Setup

```bash
# 1. Clone repository
git clone https://github.com/yourusername/productvision-studio

# 2. Copy template
cp .env.local.example .env.local

# 3. Add your keys
nano .env.local

# 4. Verify gitignore
git status  # Should NOT show .env.local

# 5. Start development
npm run dev
```

### Production Setup

```bash
# 1. Set environment variables in hosting platform
# 2. Never use development keys in production
# 3. Use separate API keys for prod
# 4. Enable rate limiting
# 5. Monitor API usage
```

---

## 🚨 What to Do If Key is Exposed

### If You Accidentally Commit API Key:

1. **Immediately Revoke Key**
   - Go to Bria dashboard
   - Revoke the exposed key
   - Generate new key

2. **Remove from Git History**
   ```bash
   # Use git-filter-repo or BFG Repo-Cleaner
   # This is complex - better to rotate key
   ```

3. **Update Configuration**
   ```bash
   # Update .env.local with new key
   NEXT_PUBLIC_BRIA_API_KEY=new_key_here
   ```

4. **Force Push (if necessary)**
   ```bash
   # Only if you cleaned history
   git push --force
   ```

5. **Notify Team**
   - Inform team members
   - Have them pull latest changes
   - Update their .env.local

---

## 🔍 Security Checklist

### Before Committing
- [ ] `.env.local` is gitignored
- [ ] No API keys in source code
- [ ] `.env.local.example` has no real keys
- [ ] Sensitive data not in comments
- [ ] No hardcoded credentials

### Before Deploying
- [ ] Production keys are different from dev
- [ ] Environment variables set in platform
- [ ] API keys have appropriate permissions
- [ ] Rate limiting enabled
- [ ] Monitoring configured

### Regular Maintenance
- [ ] Rotate API keys quarterly
- [ ] Review access logs
- [ ] Update dependencies
- [ ] Check for security advisories
- [ ] Audit environment variables

---

## 📊 Environment Variable Reference

### Required Variables

| Variable | Type | Description | Example |
|----------|------|-------------|---------|
| `NEXT_PUBLIC_COMFYUI_URL` | Public | ComfyUI server URL | `http://localhost:8188` |
| `OLLAMA_URL` | Private | Ollama server URL | `http://localhost:11434` |
| `NEXT_PUBLIC_BRIA_API_KEY` | Public* | Bria API key | `eyJ0eXBlIjoiY29tZnkiL...` |

*Note: While public, this key should still be kept secure and rotated regularly.

### Optional Variables

| Variable | Type | Description | Default |
|----------|------|-------------|---------|
| `NODE_ENV` | Private | Environment | `development` |
| `PORT` | Private | Server port | `3000` |

---

## 🛠️ Troubleshooting

### "API Key Invalid" Error

**Cause**: Wrong or expired API key

**Solution**:
1. Check `.env.local` has correct key
2. Verify key on Bria dashboard
3. Generate new key if needed
4. Restart application

### "Environment Variable Not Found"

**Cause**: `.env.local` not loaded

**Solution**:
1. Verify `.env.local` exists
2. Check file is in root directory
3. Restart development server
4. Check for typos in variable names

### "CORS Error with API"

**Cause**: API key not properly configured

**Solution**:
1. Verify `NEXT_PUBLIC_` prefix
2. Check key format
3. Restart application
4. Clear browser cache

---

## 📚 Additional Resources

### Official Documentation
- **Next.js Environment Variables**: https://nextjs.org/docs/basic-features/environment-variables
- **Bria API Docs**: https://bria.ai/docs
- **Git Security**: https://docs.github.com/en/code-security

### Security Tools
- **git-secrets**: Prevent committing secrets
- **truffleHog**: Find secrets in Git history
- **dotenv-vault**: Encrypted .env files

### Best Practices
- **OWASP**: https://owasp.org/
- **12-Factor App**: https://12factor.net/config
- **Security Checklist**: https://github.com/FallibleInc/security-guide-for-developers

---

## ✅ Summary

### Key Takeaways

1. **Never commit `.env.local`** - It's gitignored for a reason
2. **Use `.env.local.example`** - Template for others
3. **Rotate keys regularly** - Security best practice
4. **Separate dev/prod keys** - Different environments
5. **Monitor API usage** - Detect unauthorized use

### Quick Commands

```bash
# Setup
cp .env.local.example .env.local

# Verify gitignore
git status

# Check environment
npm run dev

# Verify keys loaded
curl http://localhost:3000/api/health
```

---

**Security Level**: 🟢 Production Ready  
**Last Updated**: December 9, 2024  
**Review Frequency**: Quarterly
