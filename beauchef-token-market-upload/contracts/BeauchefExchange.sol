// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title Beauchef Exchange
/// @notice Marketplace for study materials and tutoring for Beauchef Plan Común courses.
/// @dev Payments use native AVAX. The contract does not hold funds after a successful purchase.
contract BeauchefExchange {
    uint256 public nextOfferId = 1;
    bool private redeemLocked;

    struct Offer {
        address seller;
        string course;
        string description;
        uint256 priceWei;
        bool redeemed;
    }

    mapping(uint256 => Offer) public offers;

    event OfferCreated(
        uint256 indexed offerId,
        address indexed seller,
        string course,
        uint256 priceWei
    );
    event OfferRedeemed(
        uint256 indexed offerId,
        address indexed buyer,
        address indexed seller,
        uint256 priceWei
    );

    error EmptyText();
    error InvalidPrice();
    error OfferDoesNotExist();
    error CannotBuyOwnOffer();
    error OfferAlreadyRedeemed();
    error IncorrectPayment();
    error SellerPaymentFailed();
    error ReentrantCall();

    /// @notice Publishes a tutoring or study material offer for a course.
    /// @dev priceWei is denominated in wei (1 AVAX = 1e18 wei).
    function createOffer(
        string calldata course,
        string calldata description,
        uint256 priceWei
    ) external returns (uint256 offerId) {
        if (bytes(course).length == 0 || bytes(description).length == 0) revert EmptyText();
        if (priceWei == 0) revert InvalidPrice();

        offerId = nextOfferId++;
        offers[offerId] = Offer({
            seller: msg.sender,
            course: course,
            description: description,
            priceWei: priceWei,
            redeemed: false
        });

        emit OfferCreated(offerId, msg.sender, course, priceWei);
    }

    /// @notice Purchases an offer by paying its exact price in native AVAX.
    /// @dev Marks the offer before sending AVAX, preventing it from being bought twice.
    function redeemOffer(uint256 offerId) external payable {
        if (redeemLocked) revert ReentrantCall();

        Offer storage offer = offers[offerId];
        if (offer.seller == address(0)) revert OfferDoesNotExist();
        if (offer.redeemed) revert OfferAlreadyRedeemed();
        if (offer.seller == msg.sender) revert CannotBuyOwnOffer();
        if (msg.value != offer.priceWei) revert IncorrectPayment();

        offer.redeemed = true;
        redeemLocked = true;

        (bool sent, ) = payable(offer.seller).call{value: msg.value}("");
        if (!sent) revert SellerPaymentFailed();

        redeemLocked = false;
        emit OfferRedeemed(offerId, msg.sender, offer.seller, msg.value);
    }
}
