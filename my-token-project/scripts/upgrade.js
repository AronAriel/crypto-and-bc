const { ethers, upgrades } = require("hardhat");

async function main() {

    const proxyAddress = "0x6eDDAF3F5d6365Da9441F1bB1ECBB6C548865874";

    console.log("Loading V2 contract...");

    const ERC20V2 = await ethers.getContractFactory(
        "contracts/ERC20V2.sol:ERC20V2"
    );

    console.log("Upgrading proxy...");

    const upgraded = await upgrades.upgradeProxy(
        proxyAddress,
        ERC20V2
    );

    await upgraded.waitForDeployment();

    console.log(" Upgrade successful");
    console.log("Proxy address:", await upgraded.getAddress());
}

main().catch(console.error);