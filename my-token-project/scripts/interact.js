const { ethers } = require("hardhat");

async function main() {

    const proxyAddress = "0x6eDDAF3F5d6365Da9441F1bB1ECBB6C548865874";

    const token = await ethers.getContractAt(
        "contracts/ERC20V1Upgradeable.sol:ERC20V1",
        proxyAddress
    );

    const [user] = await ethers.getSigners();

    console.log("User:", user.address);

    const user2 = "0x000000000000000000000000000000000000dEaD";

    let bal = await token.balanceOf(user.address);
    console.log("Initial balance:", bal.toString());

    console.log("Minting...");
    await (await token.mint(user.address, ethers.parseEther("100"))).wait();

    bal = await token.balanceOf(user.address);
    console.log("After mint:", bal.toString());

    console.log("Transferring...");

    await (await token.transfer(user2, ethers.parseEther("10"))).wait();

    console.log("User1:", await token.balanceOf(user.address));
    console.log("User2:", await token.balanceOf(user2));
}

main().catch(console.error);