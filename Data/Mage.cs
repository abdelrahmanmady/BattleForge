namespace Data
{
    public class Mage : Character
    {
        public Mage(string name, int health, int attackPts, int defensePts) : base(name, health, attackPts, defensePts) { }

        public void CastSpell(Character target)
        {
            int damage = (3 * AttackPoints) - target.DefensePoints;
            if (damage > 0)
            {
                target.TakeDamage(damage);
                Console.WriteLine($"{Name} casts a spell on {target.Name} for {damage} damage!");
            }
            else
            {
                Console.WriteLine($"{Name}'s spell has no effect on {target.Name}");
            }
        }

        public sealed override void Defend()
        {
            Console.WriteLine($"{Name} cannot defend!");
        }
    }
}
