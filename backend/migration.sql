CREATE TABLE IF NOT EXISTS `__EFMigrationsHistory` (
    `MigrationId` varchar(150) CHARACTER SET utf8mb4 NOT NULL,
    `ProductVersion` varchar(32) CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK___EFMigrationsHistory` PRIMARY KEY (`MigrationId`)
) CHARACTER SET=utf8mb4;

START TRANSACTION;

ALTER DATABASE CHARACTER SET utf8mb4;

CREATE TABLE `DiscountCodes` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Code` longtext CHARACTER SET utf8mb4 NOT NULL,
    `DiscountType` longtext CHARACTER SET utf8mb4 NOT NULL,
    `DiscountValue` decimal(65,30) NOT NULL,
    `IsActive` tinyint(1) NOT NULL,
    `MaxUses` int NOT NULL,
    `CurrentUses` int NOT NULL,
    `ApplicableCategory` longtext CHARACTER SET utf8mb4 NULL,
    `ApplicableProductId` int NULL,
    `ApplicableProductIds` longtext CHARACTER SET utf8mb4 NULL,
    `CreatedAt` datetime(6) NOT NULL,
    CONSTRAINT `PK_DiscountCodes` PRIMARY KEY (`Id`)
) CHARACTER SET=utf8mb4;

CREATE TABLE `Products` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Title` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Description` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Price` decimal(65,30) NOT NULL,
    `StockQuantity` int NOT NULL,
    `LicenseDurationMonths` int NOT NULL,
    `CreatedAt` datetime(6) NOT NULL,
    `Category` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Tags` longtext CHARACTER SET utf8mb4 NOT NULL,
    `SupportedFeatures` longtext CHARACTER SET utf8mb4 NOT NULL,
    `UnsupportedFeatures` longtext CHARACTER SET utf8mb4 NOT NULL,
    `SupportedPlatforms` longtext CHARACTER SET utf8mb4 NOT NULL,
    `SourceFileName` longtext CHARACTER SET utf8mb4 NULL,
    CONSTRAINT `PK_Products` PRIMARY KEY (`Id`)
) CHARACTER SET=utf8mb4;

CREATE TABLE `Users` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Email` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
    `PasswordHash` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Role` longtext CHARACTER SET utf8mb4 NOT NULL,
    `BillingAddress` longtext CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK_Users` PRIMARY KEY (`Id`)
) CHARACTER SET=utf8mb4;

CREATE TABLE `ProductMedia` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `ProductId` int NOT NULL,
    `FilePath` longtext CHARACTER SET utf8mb4 NOT NULL,
    `IsMain` tinyint(1) NOT NULL,
    `MediaType` longtext CHARACTER SET utf8mb4 NOT NULL,
    `DisplayOrder` int NOT NULL,
    CONSTRAINT `PK_ProductMedia` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_ProductMedia_Products_ProductId` FOREIGN KEY (`ProductId`) REFERENCES `Products` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;

CREATE TABLE `CartItems` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `ProductId` int NOT NULL,
    `Quantity` int NOT NULL,
    CONSTRAINT `PK_CartItems` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_CartItems_Products_ProductId` FOREIGN KEY (`ProductId`) REFERENCES `Products` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_CartItems_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;

CREATE TABLE `Orders` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `TotalPrice` decimal(65,30) NOT NULL,
    `ShopierOrderNumber` longtext CHARACTER SET utf8mb4 NOT NULL,
    `Status` longtext CHARACTER SET utf8mb4 NOT NULL,
    `CreatedAt` datetime(6) NOT NULL,
    `BillingAddress` longtext CHARACTER SET utf8mb4 NOT NULL,
    `DiscountCodeId` int NULL,
    `DiscountApplied` decimal(65,30) NOT NULL,
    `FinalTotal` decimal(65,30) NOT NULL,
    CONSTRAINT `PK_Orders` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_Orders_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;

CREATE TABLE `WishlistItems` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `UserId` int NOT NULL,
    `ProductId` int NOT NULL,
    `AddedAt` datetime(6) NOT NULL,
    CONSTRAINT `PK_WishlistItems` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_WishlistItems_Products_ProductId` FOREIGN KEY (`ProductId`) REFERENCES `Products` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_WishlistItems_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;

CREATE TABLE `Licenses` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `LicenseKey` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
    `ProductId` int NOT NULL,
    `UserId` int NOT NULL,
    `OrderId` int NOT NULL,
    `HardwareId` longtext CHARACTER SET utf8mb4 NULL,
    `IsActivated` tinyint(1) NOT NULL,
    `StartDate` datetime(6) NOT NULL,
    `EndDate` datetime(6) NOT NULL,
    `Status` longtext CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK_Licenses` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_Licenses_Orders_OrderId` FOREIGN KEY (`OrderId`) REFERENCES `Orders` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_Licenses_Products_ProductId` FOREIGN KEY (`ProductId`) REFERENCES `Products` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_Licenses_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;

CREATE TABLE `OrderItems` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `OrderId` int NOT NULL,
    `ProductId` int NOT NULL,
    `Quantity` int NOT NULL,
    `Price` decimal(65,30) NOT NULL,
    CONSTRAINT `PK_OrderItems` PRIMARY KEY (`Id`),
    CONSTRAINT `FK_OrderItems_Orders_OrderId` FOREIGN KEY (`OrderId`) REFERENCES `Orders` (`Id`) ON DELETE CASCADE,
    CONSTRAINT `FK_OrderItems_Products_ProductId` FOREIGN KEY (`ProductId`) REFERENCES `Products` (`Id`) ON DELETE CASCADE
) CHARACTER SET=utf8mb4;

INSERT INTO `Products` (`Id`, `Category`, `CreatedAt`, `Description`, `LicenseDurationMonths`, `Price`, `SourceFileName`, `StockQuantity`, `SupportedFeatures`, `SupportedPlatforms`, `Tags`, `Title`, `UnsupportedFeatures`)
VALUES (1, 'Genel', TIMESTAMP '2026-06-01 00:00:00', 'The ultimate IDE for modern web and backend developers. Built-in debugger, visual refactoring tools, and deep integration with git.', 12, 499.0, NULL, 100, '[]', '[]', '[]', 'Ultimate Code Editor', '[]'),
(2, 'Genel', TIMESTAMP '2026-06-05 00:00:00', 'Analyze, query, and design databases with ease. Supports PostgreSQL, MySQL, SQLite, and MongoDB. Premium schemas visualizer included.', 12, 299.0, NULL, 50, '[]', '[]', '[]', 'Database Visualizer Pro', '[]');

INSERT INTO `Users` (`Id`, `BillingAddress`, `Email`, `Name`, `PasswordHash`, `Role`)
VALUES (1, '', 'admin@admin.com', 'Admin User', '$2a$11$bwqySTjArvdsp3jJiK6BAefKAAtPOPpK6o30iPDlvIMNBQLT5iWwO', 'Admin'),
(2, '', 'john@customer.com', 'John Customer', '$2a$11$t61PBYh96u83b2dVgeWAfOKdiUVXoX/Z9bWwdMWgsJbTNSY90pUiW', 'Customer');

INSERT INTO `ProductMedia` (`Id`, `DisplayOrder`, `FilePath`, `IsMain`, `MediaType`, `ProductId`)
VALUES (1, 0, '/uploads/code_editor_main.jpg', TRUE, 'Image', 1),
(2, 0, '/uploads/code_editor_demo.mp4', FALSE, 'Video', 1),
(3, 0, '/uploads/db_visualizer_main.jpg', TRUE, 'Image', 2);

CREATE INDEX `IX_CartItems_ProductId` ON `CartItems` (`ProductId`);

CREATE INDEX `IX_CartItems_UserId` ON `CartItems` (`UserId`);

CREATE UNIQUE INDEX `IX_Licenses_LicenseKey` ON `Licenses` (`LicenseKey`);

CREATE INDEX `IX_Licenses_OrderId` ON `Licenses` (`OrderId`);

CREATE INDEX `IX_Licenses_ProductId` ON `Licenses` (`ProductId`);

CREATE INDEX `IX_Licenses_UserId` ON `Licenses` (`UserId`);

CREATE INDEX `IX_OrderItems_OrderId` ON `OrderItems` (`OrderId`);

CREATE INDEX `IX_OrderItems_ProductId` ON `OrderItems` (`ProductId`);

CREATE INDEX `IX_Orders_UserId` ON `Orders` (`UserId`);

CREATE INDEX `IX_ProductMedia_ProductId` ON `ProductMedia` (`ProductId`);

CREATE UNIQUE INDEX `IX_Users_Email` ON `Users` (`Email`);

CREATE INDEX `IX_WishlistItems_ProductId` ON `WishlistItems` (`ProductId`);

CREATE INDEX `IX_WishlistItems_UserId` ON `WishlistItems` (`UserId`);

INSERT INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`)
VALUES ('20260629124924_InitialCreateMySql', '8.0.8');

COMMIT;

