using Microsoft.EntityFrameworkCore;
using backend.Models;
using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using System.Linq;

namespace backend.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductMedia> ProductMedia { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<WishlistItem> WishlistItems { get; set; }
        public DbSet<DiscountCode> DiscountCodes { get; set; }
        public DbSet<License> Licenses { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configuration
            modelBuilder.Entity<User>().HasIndex(u => u.Email).IsUnique();

            // ProductMedia configuration
            modelBuilder.Entity<ProductMedia>()
                .HasOne<Product>()
                .WithMany(p => p.Media)
                .HasForeignKey(m => m.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            // CartItem configuration
            modelBuilder.Entity<CartItem>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<CartItem>()
                .HasOne(c => c.Product)
                .WithMany()
                .HasForeignKey(c => c.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            // Order configuration
            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany()
                .HasForeignKey(o => o.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // OrderItem configuration
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            // WishlistItem configuration
            modelBuilder.Entity<WishlistItem>()
                .HasOne(w => w.User)
                .WithMany()
                .HasForeignKey(w => w.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<WishlistItem>()
                .HasOne(w => w.Product)
                .WithMany()
                .HasForeignKey(w => w.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            // License configuration
            modelBuilder.Entity<License>()
                .HasIndex(l => l.LicenseKey)
                .IsUnique();

            modelBuilder.Entity<License>()
                .HasOne(l => l.Product)
                .WithMany()
                .HasForeignKey(l => l.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<License>()
                .HasOne(l => l.User)
                .WithMany()
                .HasForeignKey(l => l.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<License>()
                .HasOne(l => l.Order)
                .WithMany()
                .HasForeignKey(l => l.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            // Seed Admin User
            // Password: "admin123" hashed with BCrypt
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    Name = "Admin User",
                    Email = "admin@admin.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                    Role = "Admin"
                },
                new User
                {
                    Id = 2,
                    Name = "John Customer",
                    Email = "john@customer.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                    Role = "Customer"
                }
            );

            // Seed Products
            modelBuilder.Entity<Product>().HasData(
                new Product
                {
                    Id = 1,
                    Title = "Ultimate Code Editor",
                    Description = "The ultimate IDE for modern web and backend developers. Built-in debugger, visual refactoring tools, and deep integration with git.",
                    Price = 499.00m,
                    StockQuantity = 100,
                    LicenseDurationMonths = 12,
                    CreatedAt = new DateTime(2026, 6, 1, 0, 0, 0, DateTimeKind.Utc),
                    SourceFileName = null
                },
                new Product
                {
                    Id = 2,
                    Title = "Database Visualizer Pro",
                    Description = "Analyze, query, and design databases with ease. Supports PostgreSQL, MySQL, SQLite, and MongoDB. Premium schemas visualizer included.",
                    Price = 299.00m,
                    StockQuantity = 50,
                    LicenseDurationMonths = 12,
                    CreatedAt = new DateTime(2026, 6, 5, 0, 0, 0, DateTimeKind.Utc),
                    SourceFileName = null
                }
            );

            // Seed ProductMedia
            modelBuilder.Entity<ProductMedia>().HasData(
                new ProductMedia
                {
                    Id = 1,
                    ProductId = 1,
                    FilePath = "/uploads/code_editor_main.jpg",
                    IsMain = true,
                    MediaType = "Image"
                },
                new ProductMedia
                {
                    Id = 2,
                    ProductId = 1,
                    FilePath = "/uploads/code_editor_demo.mp4",
                    IsMain = false,
                    MediaType = "Video"
                },
                new ProductMedia
                {
                    Id = 3,
                    ProductId = 2,
                    FilePath = "/uploads/db_visualizer_main.jpg",
                    IsMain = true,
                    MediaType = "Image"
                }
            );

            // MySQL Value Converters for list columns (no native array type in MySQL)
            var stringListComparer = new ValueComparer<List<string>>(
                (c1, c2) => c1 != null && c2 != null ? c1.SequenceEqual(c2) : c1 == c2,
                c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                c => c.ToList()
            );

            var intListComparer = new ValueComparer<List<int>>(
                (c1, c2) => c1 != null && c2 != null ? c1.SequenceEqual(c2) : c1 == c2,
                c => c.Aggregate(0, (a, v) => HashCode.Combine(a, v.GetHashCode())),
                c => c.ToList()
            );

            modelBuilder.Entity<Product>()
                .Property(p => p.Tags)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>()
                );
            modelBuilder.Entity<Product>().Property(p => p.Tags).Metadata.SetValueComparer(stringListComparer);

            modelBuilder.Entity<Product>()
                .Property(p => p.SupportedFeatures)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>()
                );
            modelBuilder.Entity<Product>().Property(p => p.SupportedFeatures).Metadata.SetValueComparer(stringListComparer);

            modelBuilder.Entity<Product>()
                .Property(p => p.UnsupportedFeatures)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>()
                );
            modelBuilder.Entity<Product>().Property(p => p.UnsupportedFeatures).Metadata.SetValueComparer(stringListComparer);

            modelBuilder.Entity<Product>()
                .Property(p => p.SupportedPlatforms)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<string>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<string>()
                );
            modelBuilder.Entity<Product>().Property(p => p.SupportedPlatforms).Metadata.SetValueComparer(stringListComparer);

            modelBuilder.Entity<DiscountCode>()
                .Property(d => d.ApplicableProductIds)
                .HasConversion(
                    v => System.Text.Json.JsonSerializer.Serialize(v, (System.Text.Json.JsonSerializerOptions?)null),
                    v => System.Text.Json.JsonSerializer.Deserialize<List<int>>(v, (System.Text.Json.JsonSerializerOptions?)null) ?? new List<int>()
                );
            modelBuilder.Entity<DiscountCode>().Property(d => d.ApplicableProductIds).Metadata.SetValueComparer(intListComparer);
        }
    }
}
