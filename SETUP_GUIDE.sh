#!/bin/bash

# 🚀 AVIAERO CHATBOT QUICK START - After Fixes

echo "═══════════════════════════════════════════════════════════"
echo "  ✨ AVIAERO CHATBOT - KNOWLEDGE BASE SETUP"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 FIXES APPLIED:${NC}"
echo "  1. ✅ Fixed hardcoded search query in chat.service.ts"
echo "  2. ✅ Created AppInitializerService for auto-bootstrap"
echo "  3. ✅ Updated app.module.ts to auto-ingest URLs"
echo "  4. ✅ Added npm scripts for manual bootstrap"
echo "  5. ✅ Improved error logging throughout"
echo ""

echo -e "${BLUE}🚀 QUICK START:${NC}"
echo ""
echo "  Option 1: Auto-ingest on first startup (RECOMMENDED)"
echo "  $ npm run start:dev"
echo "  → Wait for 'Knowledge Bootstrap Complete' message"
echo ""

echo "  Option 2: Manual bootstrap before starting"
echo "  $ npm run bootstrap:knowledge"
echo "  $ npm run start:dev"
echo ""

echo "  Option 3: Ingest specific URLs via API"
echo "  $ curl -X POST http://localhost:3001/knowledge/ingest-urls \\"
echo "    -H 'Content-Type: application/json' \\"
echo "    -d '{\"urls\": [\"https://example.com/doc.pdf\"]}'"
echo ""

echo -e "${BLUE}✅ VERIFY SETUP:${NC}"
echo ""
echo "  1. Check documents were ingested:"
echo "     $ curl http://localhost:3001/knowledge/documents | jq 'length'"
echo "     → Should return > 100"
echo ""

echo "  2. Test the chatbot:"
echo "     $ curl -X POST http://localhost:3001/chat/send \\"
echo "       -H 'Content-Type: application/json' \\"
echo "       -d '{"
echo "         \"userId\":\"test\","
echo "         \"conversationId\":\"test\","
echo "         \"message\":\"What is radiotelephony?\""
echo "       }'"
echo ""

echo "  3. Monitor bootstrap in real-time:"
echo "     $ npm run start:dev | grep -i 'bootstrap\\|retrieved\\|documents'"
echo ""

echo -e "${YELLOW}⚠️  IMPORTANT NOTES:${NC}"
echo ""
echo "  • First startup will take 5-10 minutes (ingesting ~20 PDFs)"
echo "  • Each subsequent startup will skip bootstrap (only 1st run)"
echo "  • To re-ingest, delete records: npm run bootstrap:knowledge"
echo "  • Requires GEMINI_API_KEY environment variable"
echo "  • PostgreSQL must be running"
echo ""

echo -e "${GREEN}📚 KNOWLEDGE BASE URLS:${NC}"
echo "  Location: modules/knowledge/knowledge-urls.ts"
echo "  Add/remove URLs there to customize knowledge base"
echo ""

echo -e "${GREEN}📖 DOCUMENTATION:${NC}"
echo "  See: CODE_REVIEW_FIXES.md"
echo ""

echo "═══════════════════════════════════════════════════════════"
