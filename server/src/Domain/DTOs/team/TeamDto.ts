export default class TeamDto{
    public constructor(
        public name: string = '',
        public tag: string = '',
        public logo: string = '',
        public description: string = '',
        public gameId: number = 0,
    ){}
}