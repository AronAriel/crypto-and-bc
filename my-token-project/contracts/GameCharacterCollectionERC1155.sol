// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155URIStorage.sol";

/// @title ERC-1155 game character collection
/// @notice Ten character token IDs with marketplace-compatible per-token metadata URIs.
contract GameCharacterCollectionERC1155 is ERC1155URIStorage, ERC1155Supply, Ownable {
    error InvalidCharacterId(uint256 id);
    error MaxCollectionSupplyExceeded(uint256 requestedTotal);

    uint256 public constant FIRST_CHARACTER_ID = 1;
    uint256 public constant LAST_CHARACTER_ID = 10;
    uint256 public constant MAX_COLLECTION_SUPPLY = 10;

    uint256 public totalMinted;

    constructor(address initialOwner, string[10] memory characterMetadataURIs) ERC1155("") Ownable(initialOwner) {
        for (uint256 i = 0; i < characterMetadataURIs.length; i++) {
            _setURI(FIRST_CHARACTER_ID + i, characterMetadataURIs[i]);
        }
    }

    function mintCharacter(address to, uint256 id, uint256 amount, bytes calldata data) external onlyOwner {
        _validateId(id);
        _increaseMinted(amount);
        _mint(to, id, amount, data);
    }

    /// @notice Batch minting demonstrates ERC-1155 efficiency by creating several character IDs in one call.
    function mintBatchCharacters(
        address to,
        uint256[] calldata ids,
        uint256[] calldata amounts,
        bytes calldata data
    ) external onlyOwner {
        uint256 requestedAmount;

        for (uint256 i = 0; i < ids.length; i++) {
            _validateId(ids[i]);
            requestedAmount += amounts[i];
        }

        _increaseMinted(requestedAmount);
        _mintBatch(to, ids, amounts, data);
    }

    function setCharacterURI(uint256 id, string calldata newURI) external onlyOwner {
        _validateId(id);
        _setURI(id, newURI);
        emit URI(newURI, id);
    }

    function uri(uint256 id) public view override(ERC1155, ERC1155URIStorage) returns (string memory) {
        _validateId(id);
        return super.uri(id);
    }

    function _increaseMinted(uint256 amount) private {
        uint256 requestedTotal = totalMinted + amount;
        if (requestedTotal > MAX_COLLECTION_SUPPLY) {
            revert MaxCollectionSupplyExceeded(requestedTotal);
        }

        totalMinted = requestedTotal;
    }

    function _validateId(uint256 id) private pure {
        if (id < FIRST_CHARACTER_ID || id > LAST_CHARACTER_ID) {
            revert InvalidCharacterId(id);
        }
    }

    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory values
    ) internal override(ERC1155, ERC1155Supply) {
        super._update(from, to, ids, values);
    }
}
