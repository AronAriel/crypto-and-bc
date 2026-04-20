const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken", function () {
    let MyToken;
    let myToken;
    let owner;
    let addr1;
    let addr2;

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();

        MyToken = await ethers.getContractFactory("MyToken");

        myToken = await MyToken.deploy(
            ethers.parseEther("1000000")
        );

        await myToken.waitForDeployment();
    });

    it("Should deploy with correct initial supply", async function () {
        const ownerBalance = await myToken.balanceOf(owner.address);

        expect(ownerBalance).to.equal(
            ethers.parseEther("1000000")
        );
    });

    it("Should transfer tokens between accounts", async function () {
        await myToken.transfer(
            addr1.address,
            ethers.parseEther("1000")
        );

        const balance = await myToken.balanceOf(addr1.address);

        expect(balance).to.equal(
            ethers.parseEther("1000")
        );
    });

    it("Should fail if sender doesn’t have enough tokens", async function () {
        await expect(
            myToken.connect(addr1).transfer(
                owner.address,
                ethers.parseEther("1")
            )
        ).to.be.reverted;
    });

    it("Owner can mint tokens", async function () {
    await myToken.mint(addr1.address, ethers.parseEther("1000"));

    expect(await myToken.balanceOf(addr1.address))
        .to.equal(ethers.parseEther("1000"));
});

it("Non-owner cannot mint tokens", async function () {
    await expect(
        myToken.connect(addr1).mint(
            addr1.address,
            ethers.parseEther("1000")
        )
    ).to.be.reverted;
});

it("Should transfer tokens between accounts", async function () {
    await myToken.transfer(addr1.address, ethers.parseEther("500"));

    expect(await myToken.balanceOf(addr1.address))
        .to.equal(ethers.parseEther("500"));
});

it("Should fail when transferring more than balance", async function () {
    await expect(
        myToken.connect(addr1).transfer(
            owner.address,
            ethers.parseEther("1")
        )
    ).to.be.reverted;
});


});