using System;

namespace Flexify_backend.Models
{
    public class Account
    {
        public long Id { get; set; }
        public string username { get; set; }
        public string name { get; set; }
        public string email { get; set; }
        public string password { get; set; }


        public Account(string username, string name, string email, string password)
        {
            this.username = username;
            this.name = name;
            this.email = email;
            this.password = password;
        }

    }
}

