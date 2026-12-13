using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ShippingQuote.Server.Configuration;
using ShippingQuote.Server.Data;
using ShippingQuote.Server.Models;
using ShippingQuote.Server.Services;
using System.Text;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services
	.AddControllers()
	.AddJsonOptions(options =>
	{
		options.JsonSerializerOptions.Converters
			.Add(new JsonStringEnumConverter());
	});

builder.Services.AddScoped<CarrierService>();
builder.Services.AddScoped<DeliveryServiceService>();
builder.Services.AddScoped<PricingRuleService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<TokenService>();
builder.Services.AddScoped<ResourceAccessService>();

builder.Services.Configure<JwtOptions>(
	builder.Configuration.GetSection("Jwt"));

JwtOptions jwtOptions =
	builder.Configuration
		.GetSection("Jwt")
		.Get<JwtOptions>()
	?? throw new InvalidOperationException("JWT configuration is missing.");

if (string.IsNullOrWhiteSpace(jwtOptions.Key))
{
	throw new InvalidOperationException("JWT signing key is missing.");
}

builder.Services.AddDbContext<ShippingQuoteDbContext>(options =>
	options.UseSqlServer(
		builder.Configuration.GetConnectionString("DefaultConnection"),
		sqlOptions =>
		{
			sqlOptions.EnableRetryOnFailure();
		}));

builder.Services.AddOpenApi();

builder.Services
	.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
	.AddJwtBearer(options =>
	{
		options.TokenValidationParameters = new TokenValidationParameters
		{
			ValidateIssuer = true,
			ValidIssuer = jwtOptions.Issuer,

			ValidateAudience = true,
			ValidAudience = jwtOptions.Audience,

			ValidateLifetime = true,

			ValidateIssuerSigningKey = true,
			IssuerSigningKey = new SymmetricSecurityKey(
				Encoding.UTF8.GetBytes(jwtOptions.Key)),

			ClockSkew = TimeSpan.Zero
		};
	});

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
	options.AddPolicy("Frontend", policy =>
	{
		policy
			.WithOrigins("https://localhost:65488")
			.AllowAnyHeader()
			.AllowAnyMethod();
	});
});

var app = builder.Build();

app.UseDefaultFiles();
app.MapStaticAssets();

if (app.Environment.IsDevelopment())
{
	app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors("Frontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

if (app.Environment.IsDevelopment())
{
	using var scope = app.Services.CreateScope();

	var dbContext =
		scope.ServiceProvider
			.GetRequiredService<ShippingQuoteDbContext>();

	var passwordHasher =
		scope.ServiceProvider
			.GetRequiredService<IPasswordHasher<User>>();

	await DbSeeder.SeedAsync(
		dbContext,
		passwordHasher);
}

app.Run();