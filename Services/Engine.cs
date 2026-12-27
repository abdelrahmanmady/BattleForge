using Data;

namespace Services
{
    public class Engine
    {
        public void Battle(Character c1, Character c2)
        {
            Console.WriteLine($"--- Battle betweeen {c1.Name} and {c2.Name} ---\n");

            Character current = c1;
            Character target = c2;

            while (c1.Health > 0 && c2.Health > 0)
            {
                //check type of current player to get his available skills
                if (current is Warrior warrior)
                {
                    //Warrior has 1.Attack 2.Defend 3.Charge
                    //Randomly choose a number between 1 -> 3 to choose the respective skill
                    int selected = Random.Shared.Next(1, 4);

                    switch (selected)
                    {
                        case 1:
                            warrior.Attack(target);
                            break;
                        case 2:
                            warrior.Defend();
                            break;
                        case 3:
                            warrior.Charge(target);
                            break;

                    }
                }
                else if (current is Mage mage)
                {
                    //Mage has 1.Attack 2.Defend 3.CastSpell
                    //Randomly choose a number between 1 -> 3 to choose the respective skill
                    int selected = Random.Shared.Next(1, 4);

                    switch (selected)
                    {
                        case 1:
                            mage.Attack(target);
                            break;
                        case 2:
                            mage.Defend();
                            break;
                        case 3:
                            mage.CastSpell(target);
                            break;

                    }
                }
                else if (current is Dragon dragon)
                {
                    //Dragon has 1.Attack 2.Defend 3.BreatheFire
                    //Randomly choose a number between 1 -> 3 to choose the respective skill
                    int selected = Random.Shared.Next(1, 4);

                    switch (selected)
                    {
                        case 1:
                            dragon.Attack(target);
                            break;
                        case 2:
                            dragon.Defend();
                            break;
                        case 3:
                            dragon.BreatheFire(target);
                            break;

                    }
                }

                //Print the stats after each turn
                Console.WriteLine("---------- Round Stats ----------");
                Console.WriteLine($"Player 1 health points remaining : {c1.Health} Hp");
                Console.WriteLine($"Player 2 health points remaining : {c2.Health} Hp\n");

                //Check if the target is still alive and switch attacking and defending roles.
                if (target.Health > 0)
                {
                    Character temp = current;
                    current = target;
                    target = temp;
                }
            }

            //After battle display winner's name ( current player )
            Console.WriteLine("-------------------------------------------------");
            Console.WriteLine($"{target.Name} is dead, {current.Name} is the winner.");

        }
    }
}
