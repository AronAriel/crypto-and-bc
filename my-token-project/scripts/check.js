const { ethers } = require("hardhat");

async function main() {

    const proxyAddress = "0x6eDDAF3F5d6365Da9441F1bB1ECBB6C548865874";

    const token = await ethers.getContractAt(
        "contracts/ERC20V2.sol:ERC20V2",
        proxyAddress
    );

    const [user] = await ethers.getSigners();

    console.log("Version:", await token.version());
    console.log("User:", user.address);
    console.log("Balance:", await token.balanceOf(user.address));
}

main().catch(console.error);