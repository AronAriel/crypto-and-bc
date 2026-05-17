const { expect } = require("chai");
const { ethers } = require("hardhat");

const characterURIs = Array.from(
  { length: 10 },
  (_, index) => `ipfs://example-game-characters/${index + 1}.json`
);

describe("SoulboundVisitCardERC721", function () {
  async function deployVisitCard() {
    const [owner, student, other] = await ethers.getSigners();
    const VisitCard = await ethers.getContractFactory("SoulboundVisitCardERC721");
    const visitCard = await VisitCard.deploy(owner.address);

    return { owner, student, other, visitCard };
  }

  it("allows only the owner to mint exactly one soulbound visit card per student", async function () {
    const { student, other, visitCard } = await deployVisitCard();

    await expect(visitCard.connect(other).mintVisitCard(student.address, "ipfs://card.json"))
      .to.be.revertedWithCustomError(visitCard, "OwnableUnauthorizedAccount")
      .withArgs(other.address);

    await expect(visitCard.mintVisitCard(student.address, "ipfs://card.json"))
      .to.emit(visitCard, "Transfer")
      .withArgs(ethers.ZeroAddress, student.address, 1);

    expect(await visitCard.ownerOf(1)).to.equal(student.address);
    expect(await visitCard.tokenURI(1)).to.equal("ipfs://card.json");
    expect(await visitCard.hasVisitCard(student.address)).to.equal(true);

    await expect(visitCard.mintVisitCard(student.address, "ipfs://second-card.json"))
      .to.be.revertedWithCustomError(visitCard, "AlreadyHasVisitCard")
      .withArgs(student.address);
  });

  it("blocks transfers and approvals after minting", async function () {
    const { student, other, visitCard } = await deployVisitCard();

    await visitCard.mintVisitCard(student.address, "ipfs://card.json");

    await expect(visitCard.connect(student).transferFrom(student.address, other.address, 1))
      .to.be.revertedWithCustomError(visitCard, "SoulboundTransferDisabled");

    await expect(visitCard.connect(student).approve(other.address, 1))
      .to.be.revertedWithCustomError(visitCard, "SoulboundApprovalDisabled");

    await expect(visitCard.connect(student).setApprovalForAll(other.address, true))
      .to.be.revertedWithCustomError(visitCard, "SoulboundApprovalDisabled");
  });
});

describe("GameCharacterCollectionERC1155", function () {
  async function deployCharacters() {
    const [owner, student, other] = await ethers.getSigners();
    const Characters = await ethers.getContractFactory("GameCharacterCollectionERC1155");
    const characters = await Characters.deploy(owner.address, characterURIs);

    return { owner, student, other, characters };
  }

  it("batch mints 10 character NFTs and exposes marketplace metadata URIs", async function () {
    const { owner, characters } = await deployCharacters();
    const ids = Array.from({ length: 10 }, (_, index) => index + 1);
    const amounts = Array(10).fill(1);

    await expect(characters.mintBatchCharacters(owner.address, ids, amounts, "0x"))
      .to.emit(characters, "TransferBatch");

    expect(await characters.totalMinted()).to.equal(10);

    for (const id of ids) {
      expect(await characters.balanceOf(owner.address, id)).to.equal(1);
      expect(await characters["totalSupply(uint256)"](id)).to.equal(1);
      expect(await characters.uri(id)).to.equal(`ipfs://example-game-characters/${id}.json`);
    }

    await expect(characters.mintCharacter(owner.address, 1, 1, "0x"))
      .to.be.revertedWithCustomError(characters, "MaxCollectionSupplyExceeded")
      .withArgs(11);
  });

  it("supports normal approvals and batch transfers to a student wallet", async function () {
    const { owner, student, other, characters } = await deployCharacters();
    const ids = Array.from({ length: 10 }, (_, index) => index + 1);
    const amounts = Array(10).fill(1);

    await characters.mintBatchCharacters(owner.address, ids, amounts, "0x");
    await characters.setApprovalForAll(other.address, true);

    expect(await characters.isApprovedForAll(owner.address, other.address)).to.equal(true);

    await expect(
      characters.connect(other).safeBatchTransferFrom(owner.address, student.address, [1, 2], [1, 1], "0x")
    )
      .to.emit(characters, "TransferBatch")
      .withArgs(other.address, owner.address, student.address, [1, 2], [1, 1]);

    expect(await characters.balanceOf(student.address, 1)).to.equal(1);
    expect(await characters.balanceOf(student.address, 2)).to.equal(1);
    expect(await characters.balanceOf(owner.address, 1)).to.equal(0);
    expect(await characters.balanceOf(owner.address, 2)).to.equal(0);
  });
});
