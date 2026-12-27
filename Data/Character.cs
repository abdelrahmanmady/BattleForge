namespace Data
{
    public abstract class Character
    {
        public TextWriter Output { get; init; } = Console.Out;
        public string Name { get; set; }
        public int Health { get; private set; }
        public int AttackPoints { get; protected set; }
        public int DefensePoints { get; protected set; }

        public Character(string name, int health, int attackPts, int defensePts)
        {
            Name = name;
            Health = health;
            AttackPoints = attackPts;
            DefensePoints = defensePts;
        }

        public virtual void Attack(Character target)
        {
            int damage = AttackPoints - target.DefensePoints;
            if (damage > 0)
            {
                target.TakeDamage(damage);
                Output.WriteLine($"{Name} attacks {target.Name} for {damage} damage!");
            }
            else
            {
                Output.WriteLine($"{Name}'s attack has no effect on {target.Name}");
            }
        }

        public virtual void Defend()
        {
            Output.WriteLine($"{Name} defends.");
        }

        internal void TakeDamage(int damage)
        {
            Health = Math.Max(0, Health - damage);
        }

    }
}
