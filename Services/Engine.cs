using Data;

namespace Services
{
    public record Turn(int Actor, string Action, int[] Health, int[] Defense, string Transcript = "");

    public class Engine
    {
        public void Battle(Character c1, Character c2, Action<Turn>? report = null)
        {
            c1.Output.WriteLine($"--- Battle between {c1.Name} and {c2.Name} ---\n");

            Character current = c1;
            Character target = c2;

            int remaining = 100;
            while (c1.Health > 0 && c2.Health > 0 && remaining-- > 0)
            {
                string action;
                //check type of current player to get his available skills
                if (current is Warrior warrior)
                {
                    //Warrior has 1.Attack 2.Defend 3.Charge
                    //Randomly choose a number between 1 -> 3 to choose the respective skill
                    int selected = Random.Shared.Next(1, 4);

                    switch (selected)
                    {
                        case 1:
                            action = "Attack";
                            warrior.Attack(target);
                            break;
                        case 2:
                            action = "Defend";
                            warrior.Defend();
                            break;
                        default:
                            action = "Charge";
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
                            action = "Attack";
                            mage.Attack(target);
                            break;
                        case 2:
                            action = "Defend";
                            mage.Defend();
                            break;
                        default:
                            action = "CastSpell";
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
                            action = "Attack";
                            dragon.Attack(target);
                            break;
                        case 2:
                            action = "Defend";
                            dragon.Defend();
                            break;
                        default:
                            action = "BreatheFire";
                            dragon.BreatheFire(target);
                            break;

                    }
                }

                else throw new NotSupportedException(current.GetType().Name);

                //Print the stats after each turn
                c1.Output.WriteLine("---------- Round Stats ----------");
                c1.Output.WriteLine($"Player 1 health points remaining : {c1.Health} Hp");
                c1.Output.WriteLine($"Player 2 health points remaining : {c2.Health} Hp\n");

                report?.Invoke(new Turn(current == c1 ? 0 : 1, action,
                    [c1.Health, c2.Health], [c1.DefensePoints, c2.DefensePoints]));

                //Check if the target is still alive and switch attacking and defending roles.
                if (target.Health > 0)
                {
                    Character temp = current;
                    current = target;
                    target = temp;
                }
            }

            if (target.Health > 0 && current.Health > 0)
            {
                c1.Output.WriteLine("Draw after 100 turns.");
                return;
            }

            //After battle display winner's name ( current player )
            c1.Output.WriteLine("-------------------------------------------------");
            c1.Output.WriteLine($"{target.Name} is dead, {current.Name} is the winner.");

        }
    }
}

