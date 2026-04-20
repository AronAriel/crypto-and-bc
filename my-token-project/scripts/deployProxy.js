const { ethers, upgrades } = require("hardhat");

async function main() {

    console.log("START DEPLOY");

    const ERC20V1 = await ethers.getContractFactory(
        "contracts/ERC20V1Upgradeable.sol:ERC20V1"
    );

    console.log("Factory loaded");

    const proxy = await upgrades.deployProxy(
        ERC20V1,
        [],
        { initializer: "initialize" }
    );

    console.log("TX SENT (waiting confirmations...)");

    const tx = proxy.deploymentTransaction();
    console.log("TX HASH:", tx.hash);

    await proxy.waitForDeployment();

    console.log("DEPLOY CONFIRMED");

    console.log("PROXY:", await proxy.getAddress());
}

main().catch(console.error);