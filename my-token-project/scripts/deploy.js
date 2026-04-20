const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();

    console.log("Deploying with:", deployer.address);

    const MyToken = await hre.ethers.getContractFactory("MyToken");

    const initialSupply = hre.ethers.parseEther("1000000");

    const token = await MyToken.deploy(initialSupply);

    await token.waitForDeployment();

    console.log("Deployed to:", await token.getAddress());
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});