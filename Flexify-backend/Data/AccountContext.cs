using Flexify_backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Flexify_backend.Data
{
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
}

