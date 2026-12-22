<template>
  <div class="project" :class="{ complete: project.completed }">
    <div class="actions">
      <h3 @click="showDetails = !showDetails">{{ project.title }}</h3>
      <div class="icons">
        <router-link :to="{ name: 'EditProject', params: { id: project.id } }"
          ><span class="material-symbols-outlined"> edit </span></router-link
        >
        <span @click="deleteProject" class="material-symbols-outlined"> delete </span>
        <span @click="completProject" class="material-symbols-outlined tick">
          check
        </span>
      </div>
    </div>
    <div v-if="showDetails">
      <p>{{ project.details }}</p>
    </div>
  </div>
</template>

// deleteProject() to send a delet request to the json-server and remove the project from
the list of projects in HomeView.vue. // uri is the endpoint for the specific project to
be deleted. You can use fetch with the DELETE method to achieve this. Here's how you can
implement the deleteProject method: // completProject method is currently incomplete. You
can implement it to send a PATCH request to update the project's completion status. For
example, you might want to toggle a 'completed' property on the project object. Here's how
you can implement the completProject method: // headers is set to indicate that the
request body is in JSON format. The body of the request contains the updated data for the
project, which in this case is toggling the 'completed' property. // body:
JSON.stringify({ completed: !this.project.completed }) is used to convert the JavaScript
object into a JSON string before sending it in the request body. This is necessary

<script>
export default {
  props: ["project"],

  data() {
    return {
      showDetails: false,
      uri: "http://localhost:3000/projects/" + this.project.id,
    };
  },

  methods: {
    deleteProject() {
      fetch(this.uri, { method: "DELETE" })
        .then(() => this.$emit("delete", this.project.id))
        .catch((err) => console.log(err.message));
    },

    completProject() {
      fetch(this.uri, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ completed: !this.project.completed }),
      })
        .then(() => {
          this.$emit("completed", this.project.id);
        })
        .catch((err) => console.log(err.message));
    },
  },
};
</script>

<style>
.project {
  margin: 20px auto;
  background: white;
  padding: 10px 20px;
  border-radius: 4px;
  box-shadow: 1px 2px 3px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #e90074;
}
h3 {
  cursor: pointer;
}
.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.material-symbols-outlined {
  cursor: pointer;
  font-size: 24px;
  margin-left: 10px;
  color: #bbb;
}
.material-symbols-outlined:hover {
  color: #777;
}

/* completed project */
.project.complete {
  border-left: 4px solid #00ce89;
}

.project.complete .tick {
  color: #00ce89;
}
</style>
