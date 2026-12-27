using Data;
using Services;

namespace CharactersBattleProject
{
    internal class Program
    {
        static void Main(string[] args)
        {
            Engine engine = new();
            Warrior warrior = new("Arthur", 100, 15, 0);
            Mage mage = new("Merlin", 100, 5, 10);
            Dragon dragon = new("Smaug", 100, 10, 0);

            engine.Battle(warrior, dragon);

        }
    }
}
