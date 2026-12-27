namespace Data
{
    public class Warrior : Character
    {
        public Warrior(string name, int health, int attackPts, int defensePts)
            : base(name, health, attackPts, defensePts) { }

        public void Charge(Character target)
        {
            int damage = (2 * AttackPoints) - target.DefensePoints;

            if (damage > 0)
            {
                target.TakeDamage(damage);
                Console.WriteLine($"{Name} charges {target.Name} for {damage} damage!");

            }
            else
            {
                Console.WriteLine($"{Name}'s charge has no effect on {target.Name}.");
            }
        }

        public override void Defend()
        {
            DefensePoints += 5;
            Console.WriteLine($"{Name} defends and gains 5 defense points.");
        }
    }
}
