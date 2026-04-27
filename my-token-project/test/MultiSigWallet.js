const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MultiSigWallet", function () {

    let wallet;
    let owner1, owner2, owner3, nonOwner, recipient;

    beforeEach(async function () {
        [owner1, owner2, owner3, nonOwner, recipient] = await ethers.getSigners();

        const MultiSig = await ethers.getContractFactory("MultiSigWallet");

        wallet = await MultiSig.deploy(
            [owner1.address, owner2.address, owner3.address],
            2
        );

        await wallet.waitForDeployment();

        // пополняем контракт
        await owner1.sendTransaction({
            to: await wallet.getAddress(),
            value: ethers.parseEther("1")
        });
    });

    it("Should deploy with correct owners", async function () {
        expect(await wallet.isOwner(owner1.address)).to.equal(true);
        expect(await wallet.isOwner(owner2.address)).to.equal(true);
        expect(await wallet.isOwner(owner3.address)).to.equal(true);
    });

    it("Should allow owner to submit transaction", async function () {
        await wallet.connect(owner1).submitTransaction(
            recipient.address,
            ethers.parseEther("0.1"),
            "0x"
        );

        const tx = await wallet.transactions(0);

        expect(tx.to).to.equal(recipient.address);
        expect(tx.value).to.equal(ethers.parseEther("0.1"));
        expect(tx.executed).to.equal(false);
    });

    it("Should allow owners to confirm transaction", async function () {
        await wallet.connect(owner1).submitTransaction(
            recipient.address,
            ethers.parseEther("0.1"),
            "0x"
        );

        await wallet.connect(owner1).confirmTransaction(0);
        await wallet.connect(owner2).confirmTransaction(0);

        const tx = await wallet.transactions(0);

        expect(tx.numConfirmations).to.equal(2);
    });

    it("Should execute transaction after enough confirmations", async function () {
        await wallet.connect(owner1).submitTransaction(
            recipient.address,
            ethers.parseEther("0.1"),
            "0x"
        );

        await wallet.connect(owner1).confirmTransaction(0);
        await wallet.connect(owner2).confirmTransaction(0);

        const balanceBefore = await ethers.provider.getBalance(recipient.address);

        await wallet.connect(owner1).executeTransaction(0);

        const balanceAfter = await ethers.provider.getBalance(recipient.address);

        expect(balanceAfter).to.be.gt(balanceBefore);
    });

    it("Should NOT execute transaction without enough confirmations", async function () {
        await wallet.connect(owner1).submitTransaction(
            recipient.address,
            ethers.parseEther("0.1"),
            "0x"
        );

        await wallet.connect(owner1).confirmTransaction(0);

        await expect(
            wallet.connect(owner1).executeTransaction(0)
        ).to.be.revertedWith("Not enough confirmations");
    });

    it("Should allow revoking confirmation", async function () {
        await wallet.connect(owner1).submitTransaction(
            recipient.address,
            ethers.parseEther("0.1"),
            "0x"
        );

        await wallet.connect(owner1).confirmTransaction(0);
        await wallet.connect(owner1).revokeConfirmation(0);

        const tx = await wallet.transactions(0);

        expect(tx.numConfirmations).to.equal(0);
    });

    it("Should NOT allow non-owner to interact", async function () {
        await expect(
            wallet.connect(nonOwner).submitTransaction(
                recipient.address,
                1,
                "0x"
            )
        ).to.be.revertedWith("Not owner");
    });

});