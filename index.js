const express = require('express');
const ejs = require('ejs');
const path = require('path');
const mongoose = require('mongoose');
const Campground = require('./models/campground');
const { CANCELLED } = require('dns');
const method = require('method-override');
const engine = require('ejs-mate')
mongoose.connect('mongodb://127.0.0.1:27017/yelp-Camp');

const app = express();

app.engine('ejs',engine);
app.set('views',path.join(__dirname,'views'));
app.set('view engine','ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({extended : true}));
app.use(express.json());
app.use(method('_method'));


app.get('/yelpCamp', async (req,res) => {
    const campgrounds = await Campground.find({});
    res.render('home',{ campgrounds });
})

app.get('/yelpCamp/new', (req, res) => {
    res.render('new')
})

app.get('/yelpCamp/:campground_id',async (req,res) => {
    try {
        const campground_details = await Campground.findById(req.params.campground_id);
        res.render('details', { campground_details } );
    } catch (err) {
        console.log(err);
        res.status(400).send("Something went wrong !!")
    }
   
});

app.put('/yelpCamp/:campground_id/edit', async (req,res) => {
    try {
        const { campground_id } = req.params;
        const updated_data = req.body;
        
        await Campground.findByIdAndUpdate(campground_id, {
            title: updated_data.camp_Name,
            location: updated_data.location,
            price: updated_data.Price,
            description: updated_data.description
        });
        
        res.redirect(`/yelpCamp/${campground_id}`);
    } catch (err) {
        console.error('ohh error occured !!',err);
        res.status(400).send('Something went wrong');
    }
})

app.get('/yelpCamp/:campground_id/edit', async (req,res) => {
    try {
        const campground = await Campground.findById(req.params.campground_id)
        if(!campground) throw new Error('Campground not found')
        res.render('edit', {campground})
    } catch (err) {
        console.error(err);
        res.status(400).send('Something went wrong');
    }
})

app.delete('/yelpCamp/:id/delete', async (req,res) => {
    try {
        const { id } = req.params;
        const campground = await Campground.findById(id);
        if(!campground) throw new Error ('Campground not found')
        console.log('Deleting campground:', campground.title)
        await Campground.findByIdAndDelete(id)
        res.redirect(`/yelpCamp`)
    } catch (err) {
        console.log('Delete error:', err)
        res.status(400).send('Something went wrong');
    }
})

app.post('/yelpCamp/new', async (req, res) => {
    const new_camp_details = req.body;
    const new_campground = new Campground({title : new_camp_details.camp_Name ,
        price : new_camp_details.Price , 
        description : new_camp_details.description ,
        location : new_camp_details.location
    })

    await new_campground.save();
    res.redirect('/yelpCamp');
})

app.listen(3000,() => {
    console.log('serving on port 3000');
})
