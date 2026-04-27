const { ethers } = require("hardhat");

async function main() {

    const [owner1, owner2, owner3] = await ethers.getSigners();

    console.log("Owners:");
    console.log("Owner1:", owner1.address);
    console.log("Owner2:", owner2.address);
    console.log("Owner3:", owner3.address);

    const MultiSig = await ethers.getContractFactory("MultiSigWallet");

    const owners = [owner1.address, owner2.address, owner3.address];
    const requiredConfirmations = 2;

    const wallet = await MultiSig.deploy(owners, requiredConfirmations);

    await wallet.waitForDeployment();

    console.log("MultiSig deployed to:", await wallet.getAddress());
}

main().catch(console.error);