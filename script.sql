CREATE DATABASE GoatRestaurantMVP;
GO
USE GoatRestaurantMVP;
GO

CREATE TABLE Products (
    ProductID INT IDENTITY(1,1) PRIMARY KEY,
    ProductName NVARCHAR(100),
    Price DECIMAL(18,0),
    ImageURL NVARCHAR(MAX),
    Category NVARCHAR(50)
);

CREATE TABLE Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    TableName NVARCHAR(50),
    TotalAmount DECIMAL(18,0),
    Status NVARCHAR(50) DEFAULT 'New',
    CreatedAt DATETIME DEFAULT GETDATE()
);

CREATE TABLE OrderDetails (
    DetailID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT,
    ProductName NVARCHAR(100),
    Quantity INT,
    Price DECIMAL(18,0)
);

INSERT INTO Products (ProductName, Price, Category, ImageURL) VALUES 
(N'Lẩu Dê Khô', 350000, 'Lau', 'https://images.unsplash.com/photo-1549203538-93666f7df2b8'),
(N'Dê Tái Chanh', 180000, 'Hap', 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec'),
(N'Đùi Dê Nướng', 450000, 'Nuong', 'https://images.unsplash.com/photo-1544025162-d76690b67f61'),
(N'Rượu Nếp', 60000, 'Ruou', 'https://plus.unsplash.com/premium_photo-1661331807659-c27d4224c643');
GO