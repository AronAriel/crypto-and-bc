// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

/// @title Soulbound ERC-721 student visit card
/// @notice Owner-minted identity NFT where each wallet can receive only one non-transferable card.
contract SoulboundVisitCardERC721 is ERC721URIStorage, Ownable {
    error AlreadyHasVisitCard(address student);
    error SoulboundTransferDisabled();
    error SoulboundApprovalDisabled();

    uint256 private _nextTokenId = 1;

    mapping(address student => bool minted) public hasVisitCard;

    constructor(address initialOwner) ERC721("Soulbound Student Visit Card", "SSVC") Ownable(initialOwner) {}

    /// @notice Mint one visit card to a student wallet with an off-chain metadata URI.
    function mintVisitCard(address student, string calldata metadataURI) external onlyOwner returns (uint256 tokenId) {
        if (hasVisitCard[student]) {
            revert AlreadyHasVisitCard(student);
        }

        tokenId = _nextTokenId++;
        hasVisitCard[student] = true;

        _safeMint(student, tokenId);
        _setTokenURI(tokenId, metadataURI);
    }

    /// @dev OpenZeppelin v5 transfer hook. Allows minting, blocks every post-mint movement.
    function _update(address to, uint256 tokenId, address auth) internal override returns (address from) {
        from = super._update(to, tokenId, auth);

        if (from != address(0) && to != address(0)) {
            revert SoulboundTransferDisabled();
        }
    }

    function approve(address, uint256) public pure override(ERC721, IERC721) {
        revert SoulboundApprovalDisabled();
    }

    function setApprovalForAll(address, bool) public pure override(ERC721, IERC721) {
        revert SoulboundApprovalDisabled();
    }
}
