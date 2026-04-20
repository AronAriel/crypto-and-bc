// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./ERC20V1Upgradeable.sol";

contract ERC20V2 is ERC20V1Upgradeable {

    function version() public pure returns (string memory) {
        return "V2";
    }
}