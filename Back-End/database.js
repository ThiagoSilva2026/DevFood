import {Pool} from "pg";

const URL = "postgresql://postgres:<suasenha>@localhost:5432/devfood_db"

export  const database = new Pool({
    connectionString: URL
})