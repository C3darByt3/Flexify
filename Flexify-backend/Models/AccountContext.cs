using Microsoft.EntityFrameworkCore;

namespace Flexify_backend.Models;

public class AccountContext : DbContext
{
    
    public DbSet<Account> Accounts { get; set; }
    public AccountContext(DbContextOptions<AccountContext> options) : base(options)
    {
        
    }

    //Adding additional configuration
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        //Implement method to provide options to database
    }
    
    
}