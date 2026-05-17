const hre = require("hardhat");

const STUDENT_ADDRESS = process.env.STUDENT_ADDRESS;

const visitCardURI =
  process.env.VISIT_CARD_URI ||
  "ipfs://bafkreie3pygpkxsrlzvfwkatkqbysh6s7tivqfwk27doqxjtaghp5j5554";

const characterURIs = [
  "ipfs://bafkreicw3jzyhvkuza77umvfwyhmxanfstq36x6jm5yblixv7suiqfkfnm",
  "ipfs://bafkreiev2newasva2qfrnrso5cendnpmg445n4rsy4lan6ccembkb3ytqq",
  "ipfs://bafkreihryaes3adjozqoi2watd3jf74aob4sdpeijhbqcnxvjfi665wdk4",
  "ipfs://bafkreih2zl6k3pk67pbfpaxcklus22e5x4kothxky4mynk6m3mvm3qzxbe",
  "ipfs://bafkreiga5363qf3kjxjci47hmbpslxxb76vb2dkzbnfnd323ccflfo5pxe",
  "ipfs://bafkreic22cbowsqz72ktz4wr3huxssbviodtmgotwcxycff2oj67jwt74e",
  "ipfs://bafkreidt73aryike5debojwoqmj7nghkt5ghoitejbhiide7yszthik24e",
  "ipfs://bafkreifcum5hwnxzcuaw33vxotvs2rorqlg5ir63jtj5vubzj6qsrj4oum",
  "ipfs://bafkreiapkxozxcuxekqusygkqcyyxsopnd7hho6oo3kyyj2qpe4hr6bhlq",
  "ipfs://bafkreigvxwd2lb3ankdn5zbikdvjcpzsoijrcqcjzaxsp7zynnxyrdial4",
];

async function main() {
  const [deployer, fallbackStudent] = await hre.ethers.getSigners();
  const student = STUDENT_ADDRESS || fallbackStudent?.address || deployer.address;

  const VisitCard = await hre.ethers.getContractFactory("SoulboundVisitCardERC721");
  const visitCard = await VisitCard.deploy(deployer.address);
  await visitCard.waitForDeployment();

  const Characters = await hre.ethers.getContractFactory("GameCharacterCollectionERC1155");
  const characters = await Characters.deploy(deployer.address, characterURIs);
  await characters.waitForDeployment();

  const mintVisitCardTx = await visitCard.mintVisitCard(student, visitCardURI);
  await mintVisitCardTx.wait();

  const ids = Array.from({ length: 10 }, (_, index) => index + 1);
  const amounts = Array(10).fill(1);

  const batchMintTx = await characters.mintBatchCharacters(deployer.address, ids, amounts, "0x");
  await batchMintTx.wait();

  const batchTransferTx = await characters.safeBatchTransferFrom(
    deployer.address,
    student,
    [1, 2],
    [1, 1],
    "0x"
  );
  await batchTransferTx.wait();

  console.log("SoulboundVisitCardERC721:", await visitCard.getAddress());
  console.log("GameCharacterCollectionERC1155:", await characters.getAddress());
  console.log("Student wallet:", student);
  console.log("Visit card mint tx:", mintVisitCardTx.hash);
  console.log("ERC-1155 batch mint tx:", batchMintTx.hash);
  console.log("ERC-1155 batch transfer tx:", batchTransferTx.hash);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
