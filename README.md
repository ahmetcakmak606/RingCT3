### PrivacyTS — RingCT 3.0 in TypeScript

TypeScript implementation of RingCT 3.0 for confidential transactions: hides amounts and sender while enabling public verification. Based on the paper "RingCT 3.0 for Blockchain Confidential Transaction".

Paper: `https://eprint.iacr.org/2019/508.pdf`

### Install

```bash
npm install
```

### Quick start

1) Install deps: `npm install`
2) Build or run: `npm run build` or `npm run dev`
3) Import from `privacyts` and use the functions listed below.

### Scripts

```bash
# build / dev / test
npm run build
npm run dev
npm test
```

### API at a glance

- long-term and one-time keygen: `longTermKeyGen`, `oneTimePKGen`, `oneTimeSKGen`
- commitments and accounts: `mint`, `accountGen`, `addressGen`
- transactions: `spend`
- verification: `verify`

For full types and signature details, see `src/` (e.g., `src/index.ts`, `src/ringct3.ts`, `src/address.ts`).

### Notes

This is research software. Review and audit before any production use.

### License

ISC — see `LICENSE`.
