export default class Team{
    public constructor(
        public id: number = 0,
        public name: string = '',
        public tag: string = '',
        public logo: string = '',
        public description: string = '',
        public gameId: number = 0,
        public createdAt: Date = new Date(),
    ) {}
}