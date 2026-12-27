namespace Data
{
    public class Dragon : Character
    {
        public Dragon(string name, int health, int attackPts, int defensePts) : base(name, health, attackPts, defensePts) { }

        public void BreatheFire(Character target)
        {
            int damage = (4 * AttackPoints) - target.DefensePoints;
            if (damage > 0)
            {
                target.TakeDamage(damage);
                Console.WriteLine($"{Name} breathes fire on {target.Name} for {damage} damage!");
            }
            else
            {
                Console.WriteLine($"{Name}'s fire has no effect on {target.Name}");
            }
        }
        public override void Attack(Character target)
        {
            int damage = (2 * AttackPoints) - target.DefensePoints;
            if (damage > 0)
            {
                target.TakeDamage(damage);
                Console.WriteLine($"{Name} attacks {target.Name} for {damage} damage!");
            }
            else
            {
                Console.WriteLine($"{Name}'s attack has no effect on {target.Name}.");
            }
        }
        public override void Defend()
        {
            DefensePoints += 10;
            Console.WriteLine($"{Name} defends and gains 10 defense.");
        }
    }
}
