# HW 9: ERC-721 Soulbound Visit Card and ERC-1155 Game Characters

This Hardhat project contains two separate Solidity `0.8.x` NFT contracts:

- `SoulboundVisitCardERC721.sol`: one non-transferable ERC-721 visit card per student wallet.
- `GameCharacterCollectionERC1155.sol`: ten ERC-1155 game character token IDs with batch minting and batch transfer support.

## Contracts

### SoulboundVisitCardERC721

- Uses OpenZeppelin `ERC721URIStorage` and `Ownable`.
- Only the owner can call `mintVisitCard`.
- Each student wallet can receive exactly one visit card.
- The token URI points to off-chain JSON metadata.
- Transfers are blocked after minting by overriding OpenZeppelin v5 `_update`.
- `approve` and `setApprovalForAll` always revert, so approvals are disabled.

Example ERC-721 metadata:

```json
{
  "name": "Student Visit Card #1",
  "description": "Soulbound ERC-721 visit card for a blockchain course student.",
  "image": "ipfs://bafybeiexample/student-visit-card-1.png",
  "attributes": [
    { "trait_type": "studentName", "value": "Aron Student" },
    { "trait_type": "studentID", "value": "BC-2026-001" },
    { "trait_type": "course", "value": "Blockchain and Cryptocurrency" },
    { "trait_type": "year", "value": "2026" }
  ]
}
```

### GameCharacterCollectionERC1155

- Uses OpenZeppelin `ERC1155URIStorage`, `ERC1155Supply`, and `Ownable`.
- Defines character IDs `1` through `10`.
- Stores a unique metadata URI for each character ID.
- Caps total minted supply at 10 NFTs.
- Supports owner-only single minting and batch minting.
- Keeps normal ERC-1155 transfer and approval behavior enabled.

Example ERC-1155 metadata:

```json
{
  "name": "Rune Knight",
  "description": "ERC-1155 game character #1.",
  "image": "ipfs://bafybeiexample/game-characters/1.png",
  "attributes": [
    { "trait_type": "color", "value": "Silver" },
    { "trait_type": "speed", "value": 62 },
    { "trait_type": "strength", "value": 88 },
    { "trait_type": "rarity", "value": "Rare" }
  ]
}
```

Sample metadata files are in `metadata/erc721` and `metadata/erc1155`. Upload those JSON files and image files to IPFS, then replace the example `ipfs://bafy...` values in `scripts/deploy.js` with the real IPFS URIs.

## Setup

Install dependencies if needed:

```bash
npm install
```

Compile:

```bash
npx hardhat compile
```

Run tests:

```bash
npx hardhat test
```

## Local Deployment and Demo

The deployment script deploys both contracts, mints one soulbound visit card to a student wallet, batch mints 10 ERC-1155 character NFTs to the deployer, then batch transfers character IDs `1` and `2` to the student wallet.

Run on the local Hardhat network:

```bash
npx hardhat run scripts/deploy.js
```

The script prints:

- `SoulboundVisitCardERC721` contract address.
- `GameCharacterCollectionERC1155` contract address.
- Student wallet address.
- Visit card mint transaction hash.
- ERC-1155 batch mint transaction hash.
- ERC-1155 batch transfer transaction hash.

To choose a specific student wallet:

```bash
STUDENT_ADDRESS=0xYourStudentWallet npx hardhat run scripts/deploy.js
```

On Windows PowerShell:

```powershell
$env:STUDENT_ADDRESS="0xYourStudentWallet"; npx hardhat run scripts/deploy.js
```

## Sepolia Deployment

Create a `.env` file:

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
SEPOLIA_PRIVATE_KEY=YOUR_PRIVATE_KEY_WITH_TEST_ETH
STUDENT_ADDRESS=0xYourStudentWallet
VISIT_CARD_URI=ipfs://your-real-visit-card-metadata.json
```

Then deploy and run the minting demo:

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Save the printed transaction hashes as proof of functionality for the assignment.


ERC-721 contract:
https://sepolia.etherscan.io/address/0x5cb03734f09DCD478F0850aAc550845BC0ec3a50

ERC-1155 contract:
https://sepolia.etherscan.io/address/0x3742b65C98B73F1B824402e71D4c056d7661105D

Visit card mint tx:
https://sepolia.etherscan.io/tx/0x6bd4c73f3139600841bc0abf58b8a84aa82dc18fc66330aa8824fecdefc0d9fd

ERC-1155 batch mint tx:
https://sepolia.etherscan.io/tx/0x9f6d22079980676bc886d60b89ecd917709221028d36eb257a0881add69e2740

ERC-1155 batch transfer tx:
https://sepolia.etherscan.io/tx/0xb24f25064c500afb361041f35d6d92b8351c34dc39a1f074590c33c523895db4