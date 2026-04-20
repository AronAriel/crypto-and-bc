const { ethers } = require("hardhat");

async function main() {

    const V1 = await ethers.getContractFactory("ERC20V1");
    const v1 = await V1.deploy();

    await v1.waitForDeployment();

    console.log("V1 deployed at:", await v1.getAddress());
}

main().catch(console.error);